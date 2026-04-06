import { useCallback, useEffect, useRef, useState } from 'react';
import { Article } from '../models/article.model';
import { fetchTopNews } from '../services/news/news.service';

export function useHomeViewModel() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPage, setNextPage] = useState<string | null>(null);

  // Ref guard to prevent duplicate loadMore calls
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    loadNews();
  }, []);

  async function loadNews() {
    setLoading(true);
    setError(null);
    try {
      const { articles, nextPage } = await fetchTopNews();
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
      const { articles, nextPage } = await fetchTopNews();
      setArticles(articles);
      setNextPage(nextPage);
    } catch {
      setError('Failed to refresh.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    // Use ref to prevent multiple simultaneous calls (FlatList fires onEndReached multiple times)
    if (!nextPage || loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const { articles: more, nextPage: newNext } = await fetchTopNews(nextPage);
      setArticles((prev) => [...prev, ...more]);
      setNextPage(newNext);
    } catch {
      // silently fail on load more
    } finally {
      setLoadingMore(false);
      loadingMoreRef.current = false;
    }
  }, [nextPage]);

  return { articles, loading, refreshing, loadingMore, error, onRefresh, loadMore, retry: loadNews };
}
