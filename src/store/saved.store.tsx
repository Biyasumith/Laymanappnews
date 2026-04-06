import { createContext, useContext, ReactNode } from 'react';
import { useSavedViewModel } from '../viewmodels/useSavedViewModel';
import { Article } from '../models/article.model';

interface SavedContextType {
  savedArticles: Article[];
  loading: boolean;
  error: string | null;
  toggleSave: (article: Article) => Promise<void>;
  isSaved: (articleId: string) => boolean;
  refresh: () => void;
}

const SavedContext = createContext<SavedContextType | null>(null);

// Wrap the tab layout with this so all tabs share the same saved state
export function SavedProvider({ children }: { children: ReactNode }) {
  const value = useSavedViewModel();
  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error('useSaved must be used inside SavedProvider');
  return ctx;
}
