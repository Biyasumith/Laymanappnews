import axios from 'axios';
import { Article } from '../../models/article.model';

const BASE_URL = 'https://newsdata.io/api/1/news';
const API_KEY = process.env.EXPO_PUBLIC_NEWS_API_KEY ?? '';

// Axios instance with default config
const newsApi = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // fail if no response in 10s
});

// Map raw API response to our Article model
function mapToArticle(item: any): Article {
  return {
    id: item.article_id ?? item.link,
    title: item.title ?? 'No Title',
    description: item.description ?? '',
    content: item.content ?? '',
    imageUrl: item.image_url ?? '',
    publishedAt: item.pubDate ?? '',
    source: item.source_id ?? '',
    url: item.link ?? '',
    category: item.category?.[0] ?? '',
  };
}

export async function fetchTopNews(
  page?: string,
  category?: string,
): Promise<{ articles: Article[]; nextPage: string | null }> {
  const params: Record<string, string> = {
    apikey: API_KEY,
    category: category ?? 'technology,business',
    language: 'en',
  };

  // nextPage token is used for pagination (load more)
  if (page) params.page = page;

  const response = await newsApi.get('', { params });
  const data = response.data;

  const articles = (data.results ?? [])
    .filter((item: any) => item.title && item.image_url) // only show articles with image
    .map(mapToArticle);

  return {
    articles,
    nextPage: data.nextPage ?? null,
  };
}
