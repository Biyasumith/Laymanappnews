import { useCallback, useEffect, useState } from 'react';
import { Article } from '../models/article.model';
import {
  fetchSavedArticles,
  saveArticle,
  unsaveArticle,
} from '../services/supabase/saved.service';

export function useSavedViewModel() {
  const [savedArticles, setSavedArticles] = useState<Article[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSaved();
  }, []);

  async function loadSaved() {
    setLoading(true);
    setError(null);
    try {
      const articles = await fetchSavedArticles();
      setSavedArticles(articles);
      setSavedIds(new Set(articles.map((a) => a.id)));
    } catch {
      setError('Failed to load saved articles.');
    } finally {
      setLoading(false);
    }
  }

  // Toggle save/unsave — optimistic update (UI updates instantly)
  const toggleSave = useCallback(async (article: Article) => {
    const isSaved = savedIds.has(article.id);

    // Optimistically update UI first
    if (isSaved) {
      setSavedIds((prev) => { const next = new Set(prev); next.delete(article.id); return next; });
      setSavedArticles((prev) => prev.filter((a) => a.id !== article.id));
    } else {
      setSavedIds((prev) => new Set(prev).add(article.id));
      setSavedArticles((prev) => [article, ...prev]);
    }

    // Then sync with Supabase
    try {
      if (isSaved) {
        await unsaveArticle(article.id);
      } else {
        await saveArticle(article);
      }
    } catch {
      // Revert on failure
      await loadSaved();
    }
  }, [savedIds]);

  const isSaved = useCallback(
    (articleId: string) => savedIds.has(articleId),
    [savedIds]
  );

  return {
    savedArticles,
    loading,
    error,
    toggleSave,
    isSaved,
    refresh: loadSaved,
  };
}
