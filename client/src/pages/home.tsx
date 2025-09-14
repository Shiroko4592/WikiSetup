import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { CreateArticleModal } from "@/components/wiki/create-article-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { useI18n } from "@/hooks/use-i18n";
import { Eye, Clock, FileText } from "lucide-react";
import type { PageWithCategory, Category } from "@shared/schema";

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { t, language } = useI18n();

  const { data: pages = [], isLoading: pagesLoading } = useQuery<PageWithCategory[]>({
    queryKey: ["/api/pages" + (language ? "?language=" + language : "")],
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: popularPages = [] } = useQuery<PageWithCategory[]>({
    queryKey: ["/api/pages/popular" + "?limit=6" + (language ? "&language=" + language : "")],
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleCreateSuccess = (article: any) => {
    // Navigate to the newly created article
    setLocation(`/article/${article.slug}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onCreateArticle={() => setCreateModalOpen(true)} />
        
        {/* Main Content */}
        <main className="flex-1 lg:ml-0">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
            {/* Welcome Section */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-4" data-testid="text-welcome-title">
                Welcome to WikiLiberty
              </h1>
              <p className="text-lg text-muted-foreground">
                A modern wiki platform for collaborative knowledge sharing. Create, edit, and explore articles in multiple languages.
              </p>
            </div>

            {/* Categories Section */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">{t("categories")}</h2>
              {categoriesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/category/${category.slug}`}
                      data-testid={`card-category-${category.slug}`}
                    >
                      <Card className="hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: category.color || "#6B7280" }}
                            />
                            <div>
                              <h3 className="font-medium">{category.name}</h3>
                              <p className="text-sm text-muted-foreground">{category.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Popular Articles */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">{t("popular_pages")}</h2>
              {pagesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-48" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {popularPages.map((page) => (
                    <Link
                      key={page.id}
                      href={`/article/${page.slug}`}
                      data-testid={`card-popular-article-${page.slug}`}
                    >
                      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-lg line-clamp-2">{page.title}</CardTitle>
                            {page.category && (
                              <Badge variant="secondary" className="ml-2 shrink-0">
                                {page.category.name}
                              </Badge>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          {page.summary && (
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                              {page.summary}
                            </p>
                          )}
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center">
                                <Eye className="h-3 w-3 mr-1" />
                                {page.views}
                              </div>
                              <div className="flex items-center">
                                <FileText className="h-3 w-3 mr-1" />
                                {page.revisionCount} revisions
                              </div>
                            </div>
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {new Date(page.lastUpdated || new Date()).toLocaleDateString()}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Articles */}
            <section>
              <h2 className="text-2xl font-semibold mb-4">Recent Articles</h2>
              {pagesLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {pages.slice(0, 10).map((page) => (
                    <Link
                      key={page.id}
                      href={`/article/${page.slug}`}
                      data-testid={`link-recent-article-${page.slug}`}
                    >
                      <Card className="hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h3 className="font-medium mb-1">{page.title}</h3>
                              {page.summary && (
                                <p className="text-sm text-muted-foreground line-clamp-1">
                                  {page.summary}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground ml-4">
                              {page.category && (
                                <Badge variant="outline">{page.category.name}</Badge>
                              )}
                              <div className="flex items-center">
                                <Eye className="h-3 w-3 mr-1" />
                                {page.views}
                              </div>
                              <div className="flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {new Date(page.lastUpdated || new Date()).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* Create Article Modal */}
      <CreateArticleModal
        isOpen={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={handleCreateSuccess}
      />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
