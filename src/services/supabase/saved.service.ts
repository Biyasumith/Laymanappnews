import { Article } from '../../models/article.model';
import { supabase } from './supabase.client';

// Save an article for the logged-in user
export async function saveArticle(article: Article): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not logged in');

  const { error } = await supabase.from('saved_articles').insert({
    user_id: user.id,
    article_id: article.id,
    title: article.title,
    description: article.description,
    image_url: article.imageUrl,
    url: article.url,
    source: article.source,
    published_at: article.publishedAt,
    category: article.category,
  });

  // Ignore "duplicate" error — means article already saved
  if (error && error.code !== '23505') throw error;
}

// Remove a saved article
export async function unsaveArticle(articleId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not logged in');

  const { error } = await supabase
    .from('saved_articles')
    .delete()
    .eq('user_id', user.id)
    .eq('article_id', articleId);

  if (error) throw error;
}

// Fetch all saved articles for the logged-in user
export async function fetchSavedArticles(): Promise<Article[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return []; // not logged in — return empty safely

  const { data, error } = await supabase
    .from('saved_articles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  // Map DB rows back to Article model
  return (data ?? []).map((row) => ({
    id: row.article_id,
    title: row.title,
    description: row.description ?? '',
    content: '',
    imageUrl: row.image_url ?? '',
    url: row.url ?? '',
    source: row.source ?? '',
    publishedAt: row.published_at ?? '',
    category: row.category ?? '',
  }));
}

// Check if a specific article is already saved
export async function isArticleSaved(articleId: string): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from('saved_articles')
    .select('id')
    .eq('user_id', user.id)
    .eq('article_id', articleId)
    .single();

  return !!data;
}
