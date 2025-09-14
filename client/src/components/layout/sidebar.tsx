import { Link } from "wouter";
import { Plus, Shuffle, Clock, Folder, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/hooks/use-i18n";
import type { Category, PageWithCategory } from "@shared/schema";

interface SidebarProps {
  isOpen: boolean;
  onCreateArticle: () => void;
}

export function Sidebar({ isOpen, onCreateArticle }: SidebarProps) {
  const { t, language } = useI18n();

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: popularPages = [] } = useQuery<PageWithCategory[]>({
    queryKey: ["/api/pages/popular" + "?limit=10" + (language ? "&language=" + language : "")],
  });

  return (
    <aside
      className={`w-64 bg-card border-r border-border transition-transform duration-300 lg:translate-x-0 fixed lg:sticky top-16 h-[calc(100vh-4rem)] z-40 overflow-y-auto ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
      data-testid="sidebar"
    >
      <div className="p-4">
        {/* Quick Actions */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            {t("quick_actions")}
          </h3>
          <div className="space-y-1">
            <Button
              variant="ghost"
              className="w-full justify-start text-sm"
              onClick={onCreateArticle}
              data-testid="button-create-article"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t("create_article")}
            </Button>
            <Button variant="ghost" className="w-full justify-start text-sm" data-testid="button-random-article">
              <Shuffle className="mr-2 h-4 w-4" />
              {t("random_article")}
            </Button>
            <Button variant="ghost" className="w-full justify-start text-sm" data-testid="button-recent-changes">
              <Clock className="mr-2 h-4 w-4" />
              {t("recent_changes")}
            </Button>
          </div>
        </div>

        {/* Categories */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            {t("categories")}
          </h3>
          <div className="space-y-1">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-accent text-sm transition-colors"
                data-testid={`link-category-${category.slug}`}
              >
                <div className="flex items-center space-x-2">
                  <Folder className="h-4 w-4 text-muted-foreground" />
                  <span>{category.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Popular Pages */}
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            {t("popular_pages")}
          </h3>
          <div className="space-y-1">
            {popularPages.slice(0, 5).map((page) => (
              <Link
                key={page.id}
                href={`/article/${page.slug}`}
                className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-accent text-sm transition-colors"
                data-testid={`link-popular-page-${page.slug}`}
              >
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">{page.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
