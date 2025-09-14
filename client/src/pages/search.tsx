import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { Search as SearchIcon, Filter, SortAsc, Calendar, Eye, FileText } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { CreateArticleModal } from "@/components/wiki/create-article-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import { useI18n } from "@/hooks/use-i18n";
import { AlertCircle } from "lucide-react";
import type { SearchResult, Category } from "@shared/schema";

export default function Search() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<"relevance" | "date" | "views">("relevance");
  const [, setLocation] = useLocation();
  const searchParams = useSearch();
  const { t, language } = useI18n();

  // Extract query from URL parameters
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const query = params.get("q");
    if (query) {
      setSearchQuery(query);
    }
  }, [searchParams]);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: searchResults = [], isLoading, error } = useQuery<SearchResult[]>({
    queryKey: ["/api/search" + "?q=" + encodeURIComponent(searchQuery) + (language ? "&language=" + language : "")],
    enabled: !!searchQuery.trim(),
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      setLocation(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const handleNewSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const filteredAndSortedResults = () => {
    let results = [...searchResults];

    // Filter by category
    if (categoryFilter) {
      results = results.filter(result => result.category?.id === categoryFilter);
    }

    // Sort results
    switch (sortBy) {
      case "date":
        results.sort((a, b) => new Date(b.page.lastUpdated || new Date()).getTime() - new Date(a.page.lastUpdated || new Date()).getTime());
        break;
      case "views":
        results.sort((a, b) => (b.page.views || 0) - (a.page.views || 0));
        break;
      case "relevance":
      default:
        results.sort((a, b) => b.score - a.score);
        break;
    }

    return results;
  };

  const processedResults = filteredAndSortedResults();

  return (
    <div className="min-h-screen bg-background">
      <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onCreateArticle={() => setCreateModalOpen(true)} />
        
        <main className="flex-1 lg:ml-0">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
            {/* Search Header */}
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-4" data-testid="text-search-title">
                Search Results
              </h1>
              
              {/* Search Form */}
              <form onSubmit={handleNewSearch} className="flex gap-4 mb-4">
                <div className="flex-1 relative">
                  <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder={t("search_placeholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-query"
                  />
                </div>
                <Button type="submit" data-testid="button-search-submit">
                  <SearchIcon className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </form>

              {/* Search Filters */}
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-48" data-testid="select-category-filter">
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <SortAsc className="h-4 w-4 text-muted-foreground" />
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value as typeof sortBy)}>
                    <SelectTrigger className="w-40" data-testid="select-sort-by">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="relevance">Relevance</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                      <SelectItem value="views">Views</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(categoryFilter || sortBy !== "relevance") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCategoryFilter("");
                      setSortBy("relevance");
                    }}
                    data-testid="button-clear-filters"
                  >
                    Clear filters
                  </Button>
                )}
              </div>
            </div>

            {/* Search Results */}
            <div>
              {!searchQuery.trim() ? (
                <Alert>
                  <SearchIcon className="h-4 w-4" />
                  <AlertDescription>
                    Enter a search term to find articles across the wiki.
                  </AlertDescription>
                </Alert>
              ) : isLoading ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : error ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    An error occurred while searching. Please try again.
                  </AlertDescription>
                </Alert>
              ) : (
                <>
                  {/* Results Count */}
                  <div className="flex items-center justify-between mb-6">
                    <p className="text-muted-foreground" data-testid="text-results-count">
                      {processedResults.length} result{processedResults.length !== 1 ? 's' : ''} found
                      {searchQuery && ` for "${searchQuery}"`}
                    </p>
                    {processedResults.length > 0 && (
                      <p className="text-sm text-muted-foreground">
                        Sorted by {sortBy}
                      </p>
                    )}
                  </div>

                  {/* Results List */}
                  {processedResults.length === 0 ? (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        No articles found matching your search criteria. Try different keywords or remove filters.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <div className="space-y-4">
                      {processedResults.map((result) => (
                        <Card
                          key={result.page.id}
                          className="hover:shadow-md transition-shadow"
                          data-testid={`card-search-result-${result.page.slug}`}
                        >
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-2">
                                  <Link
                                    href={`/article/${result.page.slug}`}
                                    className="text-xl font-semibold text-primary hover:underline"
                                    data-testid={`link-search-result-${result.page.slug}`}
                                  >
                                    {result.page.title}
                                  </Link>
                                  {result.category && (
                                    <Badge variant="secondary" className="text-xs">
                                      {result.category.name}
                                    </Badge>
                                  )}
                                  <Badge variant="outline" className="text-xs">
                                    Score: {result.score}
                                  </Badge>
                                </div>

                                {result.page.summary && (
                                  <p className="text-muted-foreground mb-3 line-clamp-2">
                                    {result.page.summary}
                                  </p>
                                )}

                                {result.page.tags && result.page.tags.length > 0 && (
                                  <div className="flex items-center space-x-2 mb-3">
                                    <span className="text-sm text-muted-foreground">Tags:</span>
                                    <div className="flex flex-wrap gap-1">
                                      {result.page.tags.slice(0, 5).map((tag) => (
                                        <Badge key={tag} variant="outline" className="text-xs">
                                          {tag}
                                        </Badge>
                                      ))}
                                      {result.page.tags.length > 5 && (
                                        <Badge variant="outline" className="text-xs">
                                          +{result.page.tags.length - 5} more
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                )}

                                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                  <div className="flex items-center">
                                    <Calendar className="h-3 w-3 mr-1" />
                                    {new Date(result.page.lastUpdated || new Date()).toLocaleDateString()}
                                  </div>
                                  <div className="flex items-center">
                                    <Eye className="h-3 w-3 mr-1" />
                                    {result.page.views} views
                                  </div>
                                  <div className="flex items-center">
                                    <FileText className="h-3 w-3 mr-1" />
                                    {result.page.language.toUpperCase()}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </>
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
