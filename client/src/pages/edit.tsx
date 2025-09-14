import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { z } from "zod";
import { Save, X } from "lucide-react";
import React, { useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { RichEditor } from "@/components/wiki/rich-editor";
import { CreateArticleModal } from "@/components/wiki/create-article-modal";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/hooks/use-i18n";
import { apiRequest } from "@/lib/queryClient";
import { AlertCircle } from "lucide-react";
import type { PageWithCategory } from "@shared/schema";

const editPageSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  summary: z.string().optional(),
  editSummary: z.string().optional(),
});

type EditPageForm = z.infer<typeof editPageSchema>;

export default function Edit() {
  const { slug } = useParams<{ slug: string }>();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { t, language } = useI18n();
  const queryClient = useQueryClient();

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

  const form = useForm<EditPageForm>({
    resolver: zodResolver(editPageSchema),
    defaultValues: {
      title: "",
      content: "",
      summary: "",
      editSummary: "",
    },
  });

  // Set form values when page data loads
  useEffect(() => {
    if (page) {
      form.reset({
        title: page.title,
        content: page.content,
        summary: page.summary || "",
        editSummary: "",
      });
    }
  }, [page, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: EditPageForm) => {
      if (!page) throw new Error("Page not found");
      
      return apiRequest("PUT", `/api/pages/${page.id}`, {
        ...data,
        createdBy: "admin", // In a real app, this would come from authentication
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pages/slug", slug] });
      toast({
        title: "Success",
        description: "Article updated successfully",
      });
      setLocation(`/article/${slug}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update article",
        variant: "destructive",
      });
    },
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleCancel = () => {
    setLocation(`/article/${slug}`);
  };

  const onSubmit = (data: EditPageForm) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} />
        
        <div className="flex">
          <Sidebar isOpen={sidebarOpen} onCreateArticle={() => setCreateModalOpen(true)} />
          
          <main className="flex-1 lg:ml-0">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
              <div className="space-y-6">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            </div>
          </main>
        </div>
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
              <h1 className="text-2xl font-bold" data-testid="text-edit-title">
                {t("edit")}: {page.title}
              </h1>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  data-testid="button-cancel-edit"
                >
                  <X className="mr-2 h-4 w-4" />
                  {t("cancel")}
                </Button>
                <Button
                  form="edit-form"
                  type="submit"
                  disabled={updateMutation.isPending}
                  data-testid="button-save-edit"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateMutation.isPending ? "Saving..." : t("save")}
                </Button>
              </div>
            </div>

            {/* Edit Form */}
            <Form {...form}>
              <form id="edit-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("article_title")}</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-edit-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="summary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Summary</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Brief description of the article..."
                          data-testid="input-edit-summary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="editSummary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Edit Summary</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Briefly describe your changes..."
                          data-testid="input-edit-summary-changes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content</FormLabel>
                      <FormControl>
                        <RichEditor
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Start writing your article..."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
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
