import { useCallback, useEffect, useRef, useState } from 'react';
import { Article } from '../models/article.model';
import { fetchTopNews } from '../services/news/news.service';

export const CATEGORIES = [
  { label: 'Top', value: 'technology,business' },
  { label: 'Tech', value: 'technology' },
  { label: 'Business', value: 'business' },
  { label: 'Health', value: 'health' },
  { label: 'Science', value: 'science' },
  { label: 'Sports', value: 'sports' },
] as const;

export type Category = (typeof CATEGORIES)[number];

export function useHomeViewModel() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category>(CATEGORIES[0]);

  // Ref guard to prevent duplicate loadMore calls
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    loadNews(selectedCategory.value);
  }, [selectedCategory]);

  async function loadNews(category: string) {
    setLoading(true);
    setError(null);
    try {
      const { articles, nextPage } = await fetchTopNews(undefined, category);
      setArticles(articles);
      setNextPage(nextPage);
    } catch {
      setError('Failed to load news. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const { articles, nextPage } = await fetchTopNews(undefined, selectedCategory.value);
      setArticles(articles);
      setNextPage(nextPage);
    } catch {
      setError('Failed to refresh.');
    } finally {
      setRefreshing(false);
    }
  }, [selectedCategory]);

  const loadMore = useCallback(async () => {
    // Use ref to prevent multiple simultaneous calls (FlatList fires onEndReached multiple times)
    if (!nextPage || loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const { articles: more, nextPage: newNext } = await fetchTopNews(nextPage, selectedCategory.value);
      setArticles((prev) => [...prev, ...more]);
      setNextPage(newNext);
    } catch {
      // silently fail on load more
    } finally {
      setLoadingMore(false);
      loadingMoreRef.current = false;
    }
  }, [nextPage, selectedCategory]);

  function selectCategory(category: Category) {
    if (category.value === selectedCategory.value) return;
    setSelectedCategory(category);
    setNextPage(null);
    setArticles([]);
  }

  return {
    articles,
    loading,
    refreshing,
    loadingMore,
    error,
    onRefresh,
    loadMore,
    retry: () => loadNews(selectedCategory.value),
    selectedCategory,
    selectCategory,
    categories: CATEGORIES,
  };
}
