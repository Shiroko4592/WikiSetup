import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { ArticleContent } from "@/components/wiki/article-content";
import { CreateArticleModal } from "@/components/wiki/create-article-modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import type { PageWithCategory } from "@shared/schema";

export default function Article() {
  const { slug } = useParams<{ slug: string }>();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { language } = useI18n();

  const { data: page, isLoading, error } = useQuery<PageWithCategory>({
    queryKey: ["/api/pages/slug", slug],
    queryFn: async () => {
      const response = await fetch(`/api/pages/slug/${slug}?language=${language}`);
      if (!response.ok) {
        throw new Error('Article not found');
      }
      return response.json();
    },
    enabled: !!slug,
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleEdit = () => {
    if (page) {
      setLocation(`/edit/${page.slug}`);
    }
  };

  const handleHistory = () => {
    if (page) {
      setLocation(`/history/${page.slug}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} />
        
        <div className="flex">
          <Sidebar isOpen={sidebarOpen} onCreateArticle={() => setCreateModalOpen(true)} />
          
          <main className="flex-1 lg:ml-0">
            {/* Header Skeleton */}
            <div className="bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
                <Skeleton className="h-4 w-64 mb-4" />
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <Skeleton className="h-8 w-96 mb-2" />
                    <Skeleton className="h-4 w-64" />
                  </div>
                  <div className="flex space-x-2">
                    <Skeleton className="h-10 w-20" />
                    <Skeleton className="h-10 w-20" />
                  </div>
                </div>
              </div>
            </div>

            {/* Content Skeleton */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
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

  if (error || !page) {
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

  return (
    <div className="min-h-screen bg-background">
      <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onCreateArticle={() => setCreateModalOpen(true)} />
        
        <main className="flex-1 lg:ml-0">
          <ArticleContent
            page={page}
            onEdit={handleEdit}
            onHistory={handleHistory}
          />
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
