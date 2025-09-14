import { format } from "date-fns";
import { Edit, History, Star, Share2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { useI18n } from "@/hooks/use-i18n";
import type { PageWithCategory } from "@shared/schema";
import DOMPurify from "dompurify";

interface ArticleContentProps {
  page: PageWithCategory;
  onEdit: () => void;
  onHistory: () => void;
}

export function ArticleContent({ page, onEdit, onHistory }: ArticleContentProps) {
  const { t } = useI18n();

  const renderMarkdown = (content: string) => {
    // Simple markdown to HTML converter with XSS protection
    const unsafeHtml = content
      .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mb-4">$1</h1>')
      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-semibold mb-4 mt-8">$1</h2>')
      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-semibold mb-3 mt-6">$1</h3>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
      .replace(/```([^`]+)```/g, '<pre class="bg-muted p-4 rounded-lg overflow-x-auto mb-4"><code class="font-mono">$1</code></pre>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary hover:underline">$1</a>')
      .replace(/\n\n/g, '</p><p class="mb-4 text-foreground leading-relaxed">')
      .replace(/\n/g, '<br>');
    
    // Sanitize HTML to prevent XSS attacks
    return DOMPurify.sanitize(unsafeHtml, {
      ALLOWED_TAGS: ['h1', 'h2', 'h3', 'p', 'strong', 'em', 'code', 'pre', 'a', 'br'],
      ALLOWED_ATTR: ['class', 'href']
    });
  };

  const generateTableOfContents = (content: string) => {
    const headings: { level: number; text: string; id: string }[] = [];
    const headingRegex = /^(#{1,3})\s+(.*)$/gm;
    let match;

    while ((match = headingRegex.exec(content)) !== null) {
      const level = match[1].length;
      const text = match[2];
      const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
      headings.push({ level, text, id });
    }

    return headings;
  };

  const tableOfContents = generateTableOfContents(page.content);

  return (
    <div>
      {/* Article Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground" data-testid="link-breadcrumb-home">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            {page.category && (
              <>
                <Link
                  href={`/category/${page.category.slug}`}
                  className="hover:text-foreground"
                  data-testid={`link-breadcrumb-category-${page.category.slug}`}
                >
                  {page.category.name}
                </Link>
                <ChevronRight className="h-3 w-3" />
              </>
            )}
            <span className="text-foreground font-medium">{page.title}</span>
          </nav>

          {/* Actions */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" data-testid="button-watch-page">
                <Star className="mr-1 h-4 w-4" />
                {t("watch")}
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-share-page">
                <Share2 className="mr-1 h-4 w-4" />
                {t("share")}
              </Button>
            </div>
          </div>

          {/* Title and Meta */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2" data-testid="text-article-title">
                {page.title}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <span>
                  {t("last_updated")}: {format(new Date(page.lastUpdated || new Date()), "yyyy-MM-dd")}
                </span>
                <span>•</span>
                <span>
                  {t("views")}: {page.views}
                </span>
                <span>•</span>
                <span>
                  Revisions: {page.revisionCount}
                </span>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button onClick={onEdit} data-testid="button-edit-article">
                <Edit className="mr-2 h-4 w-4" />
                {t("edit")}
              </Button>
              <Button variant="outline" onClick={onHistory} data-testid="button-view-history">
                <History className="mr-2 h-4 w-4" />
                {t("history")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Table of Contents */}
        {tableOfContents.length > 0 && (
          <div className="mb-8 p-4 bg-muted rounded-lg border border-border" data-testid="table-of-contents">
            <h2 className="font-semibold mb-3">{t("table_of_contents")}</h2>
            <nav className="space-y-1 text-sm">
              {tableOfContents.map((heading, index) => (
                <a
                  key={index}
                  href={`#${heading.id}`}
                  className={`block hover:text-primary ${heading.level === 2 ? "ml-4" : heading.level === 3 ? "ml-8" : ""}`}
                  data-testid={`link-toc-${heading.id}`}
                >
                  {heading.level === 1 ? `${index + 1}. ` : ""}
                  {heading.text}
                </a>
              ))}
            </nav>
          </div>
        )}

        {/* Article Body */}
        <div className="prose max-w-none">
          <div
            dangerouslySetInnerHTML={{
              __html: `<p class="mb-4 text-foreground leading-relaxed">${renderMarkdown(page.content)}</p>`,
            }}
            data-testid="article-content"
          />
        </div>

        {/* Tags */}
        {page.tags && page.tags.length > 0 && (
          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-muted-foreground">{t("tags")}:</span>
              <div className="flex flex-wrap gap-2">
                {page.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="text-xs"
                    data-testid={`tag-${tag}`}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
