import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { format } from "date-fns";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { CreateArticleModal } from "@/components/wiki/create-article-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, User, FileText, Eye } from "lucide-react";
import { Link } from "wouter";
import { useI18n } from "@/hooks/use-i18n";
import { AlertCircle } from "lucide-react";
import type { PageWithCategory, PageRevision } from "@shared/schema";

export default function History() {
  const { slug } = useParams<{ slug: string }>();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { t, language } = useI18n();

  const { data: page, isLoading: pageLoading, error: pageError } = useQuery<PageWithCategory>({
    queryKey: ["/api/pages/slug/" + slug + (language ? "?language=" + language : "")],
    enabled: !!slug,
  });

  const { data: revisions = [], isLoading: revisionsLoading } = useQuery<PageRevision[]>({
    queryKey: ["/api/pages", page?.id, "revisions"],
    enabled: !!page?.id,
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} />
        
        <div className="flex">
          <Sidebar isOpen={sidebarOpen} onCreateArticle={() => setCreateModalOpen(true)} />
          
          <main className="flex-1 lg:ml-0">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
              <div className="space-y-6">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (pageError || !page) {
    return (
      <div className="min-h-screen bg-background">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} />
        
        <div className="flex">
          <Sidebar isOpen={sidebarOpen} onCreateArticle={() => setCreateModalOpen(true)} />
          
          <main className="flex-1 lg:ml-0">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Article not found. The page you're looking for doesn't exist or has been moved.
                </AlertDescription>
              </Alert>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onCreateArticle={() => setCreateModalOpen(true)} />
        
        <main className="flex-1 lg:ml-0">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Link href={`/article/${page.slug}`} data-testid="link-back-to-article">
                    <Button variant="ghost" size="sm">
                      <ArrowLeft className="mr-1 h-4 w-4" />
                      Back to Article
                    </Button>
                  </Link>
                </div>
                <h1 className="text-2xl font-bold" data-testid="text-history-title">
                  {t("history")}: {page.title}
                </h1>
              </div>
              <Link href={`/edit/${page.slug}`} data-testid="link-edit-article">
                <Button>
                  <FileText className="mr-2 h-4 w-4" />
                  {t("edit")}
                </Button>
              </Link>
            </div>

            {/* Page Info */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Article Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-muted-foreground">Current Version:</span>
                    <p>{revisions.length > 0 ? revisions[0].revisionNumber : 1}</p>
                  </div>
                  <div>
                    <span className="font-medium text-muted-foreground">{t("views")}:</span>
                    <p className="flex items-center">
                      <Eye className="h-3 w-3 mr-1" />
                      {page.views}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-muted-foreground">{t("last_updated")}:</span>
                    <p className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {format(new Date(page.lastUpdated || new Date()), "PPp")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Revision History */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Revision History</h2>
              
              {revisionsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : revisions.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    No revision history available for this article.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4">
                  {revisions.map((revision, index) => (
                    <Card key={revision.id} data-testid={`card-revision-${revision.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <Badge variant={index === 0 ? "default" : "secondary"}>
                                v{revision.revisionNumber}
                                {index === 0 && " (Current)"}
                              </Badge>
                              <div className="flex items-center text-sm text-muted-foreground">
                                <User className="h-3 w-3 mr-1" />
                                {revision.createdBy}
                              </div>
                              <div className="flex items-center text-sm text-muted-foreground">
                                <Clock className="h-3 w-3 mr-1" />
                                {format(new Date(revision.createdAt || new Date()), "PPp")}
                              </div>
                            </div>
                            
                            <h3 className="font-medium mb-1">{revision.title}</h3>
                            
                            {revision.editSummary && (
                              <p className="text-sm text-muted-foreground mb-2">
                                <span className="font-medium">Edit summary:</span> {revision.editSummary}
                              </p>
                            )}

                            {revision.summary && (
                              <p className="text-sm text-muted-foreground">
                                <span className="font-medium">Article summary:</span> {revision.summary}
                              </p>
                            )}
                          </div>
                          
                          <div className="flex space-x-2 ml-4">
                            <Button
                              variant="outline"
                              size="sm"
                              data-testid={`button-view-revision-${revision.id}`}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              View
                            </Button>
                            {index !== 0 && (
                              <Button
                                variant="outline"
                                size="sm"
                                data-testid={`button-restore-revision-${revision.id}`}
                              >
                                Restore
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <CreateArticleModal
        isOpen={createModalOpen}
        onOpenChange={setCreateModalOpen}
      />

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
