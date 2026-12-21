import { cacheLife, cacheTag } from 'next/cache';
import { collection, getDocs, getFirestore } from 'firebase/firestore/lite';
import { newsPosts } from '@/data/mock-data';
import { getFirebaseApp, isFirebaseConfigured } from '@/lib/firebase';
import {
  getFeaturedNewsPost,
  getNewsBySlug,
  isNewsCategory,
  isNewsPublished,
} from '@/lib/news';
import type { NewsPost } from '@/types';

export const NEWS_CACHE_TAG = 'news';
export const NEWS_COLLECTION = 'news_articles';

type FirestoreRecord = Record<string, unknown>;

function asNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function asDateString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }

  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    const date = value.toDate();
    if (date instanceof Date && !Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }

  return undefined;
}

function asAuthorName(value: unknown): string | undefined {
  const direct = asNonEmptyString(value);
  if (direct) return direct;

  if (value && typeof value === 'object' && 'name' in value) {
    return asNonEmptyString(value.name);
  }

  return undefined;
}

function mapFirestoreArticle(id: string, data: FirestoreRecord): NewsPost | null {
  const slug = asNonEmptyString(data.slug);
  const title = asNonEmptyString(data.title);
  const excerpt = asNonEmptyString(data.excerpt);
  const content = asNonEmptyString(data.content);
  const thumbnailUrl =
    asNonEmptyString(data.thumbnailUrl) ?? asNonEmptyString(data.coverImageUrl);
  const category = data.category;
  const publishedAt = asDateString(data.publishedAt);
  const author = asAuthorName(data.author);

  if (
    !slug ||
    !title ||
    !excerpt ||
    !content ||
    !thumbnailUrl ||
    !isNewsCategory(category) ||
    !publishedAt ||
    !author
  ) {
    return null;
  }

  const mediaType = data.mediaType === 'video' || data.mediaType === 'article'
    ? data.mediaType
    : undefined;

  return {
    id,
    title,
    slug,
    excerpt,
    content,
    thumbnailUrl,
    category,
    publishedAt,
    author,
    isFeatured: data.isFeatured === true,
    mediaType,
    externalUrl: asNonEmptyString(data.externalUrl),
    sourceName:
      asNonEmptyString(data.sourceName) ?? asNonEmptyString(data.source),
    isPublished: data.isPublished !== false,
    updatedAt: asDateString(data.updatedAt),
  };
}

function sortByPublishedAtDesc(posts: NewsPost[]): NewsPost[] {
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

function getMockPublishedNewsArticles(): NewsPost[] {
  return sortByPublishedAtDesc(newsPosts.filter(isNewsPublished));
}

async function fetchPublishedNewsFromFirestore(): Promise<NewsPost[] | null> {
  if (!isFirebaseConfigured()) return null;

  const app = getFirebaseApp();
  if (!app) return null;

  try {
    const snapshot = await getDocs(collection(getFirestore(app), NEWS_COLLECTION));
    const articles = snapshot.docs
      .map((docSnap) => mapFirestoreArticle(docSnap.id, docSnap.data() as FirestoreRecord))
      .filter((post): post is NewsPost => post !== null)
      .filter(isNewsPublished);

    if (articles.length === 0) return null;

    return sortByPublishedAtDesc(articles);
  } catch {
    return null;
  }
}

async function loadPublishedNewsArticles(): Promise<NewsPost[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag(NEWS_CACHE_TAG);

  const remoteArticles = await fetchPublishedNewsFromFirestore();
  return remoteArticles ?? getMockPublishedNewsArticles();
}

export async function getPublishedNewsArticles(): Promise<NewsPost[]> {
  return loadPublishedNewsArticles();
}

export async function getFeaturedNewsArticle(): Promise<NewsPost | undefined> {
  const posts = await loadPublishedNewsArticles();
  return getFeaturedNewsPost(posts);
}

export async function getNewsArticleBySlug(
  slug: string
): Promise<NewsPost | undefined> {
  const posts = await loadPublishedNewsArticles();
  return getNewsBySlug(posts, slug);
}

export async function getAllPublishedNewsSlugs(): Promise<string[]> {
  const posts = await loadPublishedNewsArticles();
  return posts.map((post) => post.slug);
}
