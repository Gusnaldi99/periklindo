import { cacheLife, cacheTag } from 'next/cache';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  setDoc,
  updateDoc,
} from 'firebase/firestore/lite';
import { newsPosts } from '@/data/mock-data';
import { getFirebaseApp, isFirebaseConfigured } from '@/lib/firebase';
import {
  getFeaturedNewsPost,
  getNewsBySlug,
  isNewsCategory,
  isNewsPublished,
} from '@/lib/news';
import type { NewsCategory, NewsPost } from '@/types';

export const NEWS_CACHE_TAG = 'news';
export const NEWS_COLLECTION = 'news_articles';

type FirestoreRecord = Record<string, unknown>;

export type NewsArticleInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnailUrl: string;
  category: NewsCategory;
  author: string;
  publishedAt: string;
  isFeatured: boolean;
  isPublished: boolean;
  mediaType?: 'article' | 'video';
  externalUrl?: string;
  sourceName?: string;
};

export type AdminNewsListResult = {
  articles: NewsPost[];
  source: 'firestore' | 'unavailable';
  message?: string;
};

export type NewsMutationResult =
  | { ok: true; id: string; slug: string }
  | { ok: false; error: string };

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

function requireFirestore() {
  if (!isFirebaseConfigured()) {
    return {
      ok: false as const,
      error:
        'Firebase belum dikonfigurasi. Sambungkan project di C03 sebelum menulis berita.',
    };
  }

  const app = getFirebaseApp();
  if (!app) {
    return {
      ok: false as const,
      error: 'Firebase tidak dapat diinisialisasi. Periksa variabel lingkungan.',
    };
  }

  return { ok: true as const, db: getFirestore(app) };
}

function toFirestorePayload(input: NewsArticleInput): FirestoreRecord {
  const payload: FirestoreRecord = {
    title: input.title.trim(),
    slug: input.slug.trim(),
    excerpt: input.excerpt.trim(),
    content: input.content.trim(),
    thumbnailUrl: input.thumbnailUrl.trim(),
    category: input.category,
    author: input.author.trim(),
    publishedAt: input.publishedAt,
    isFeatured: input.isFeatured,
    isPublished: input.isPublished,
    updatedAt: new Date().toISOString(),
  };

  if (input.mediaType) payload.mediaType = input.mediaType;
  if (input.externalUrl?.trim()) payload.externalUrl = input.externalUrl.trim();
  if (input.sourceName?.trim()) payload.sourceName = input.sourceName.trim();

  return payload;
}

async function fetchAllNewsFromFirestore(): Promise<NewsPost[] | null> {
  const gate = requireFirestore();
  if (!gate.ok) return null;

  try {
    const snapshot = await getDocs(collection(gate.db, NEWS_COLLECTION));
    const articles = snapshot.docs
      .map((docSnap) =>
        mapFirestoreArticle(docSnap.id, docSnap.data() as FirestoreRecord)
      )
      .filter((post): post is NewsPost => post !== null);

    return sortByPublishedAtDesc(articles);
  } catch {
    return null;
  }
}

/** Daftar admin termasuk draft. Tidak memakai cache publik / mock. */
export async function listAdminNewsArticles(): Promise<AdminNewsListResult> {
  if (!isFirebaseConfigured()) {
    return {
      articles: [],
      source: 'unavailable',
      message:
        'Firebase belum terhubung. Halaman publik tetap memakai data mock. Daftar admin kosong sampai C03 selesai.',
    };
  }

  const articles = await fetchAllNewsFromFirestore();
  if (!articles) {
    return {
      articles: [],
      source: 'unavailable',
      message:
        'Gagal membaca koleksi berita dari Firestore. Periksa rules dan kredensial (C03).',
    };
  }

  return { articles, source: 'firestore' };
}

export async function getAdminNewsArticleById(
  id: string
): Promise<NewsPost | null> {
  const gate = requireFirestore();
  if (!gate.ok) return null;

  try {
    const snap = await getDoc(doc(gate.db, NEWS_COLLECTION, id));
    if (!snap.exists()) return null;
    return mapFirestoreArticle(snap.id, snap.data() as FirestoreRecord);
  } catch {
    return null;
  }
}

async function assertSlugAvailable(
  slug: string,
  excludeId?: string
): Promise<string | null> {
  const articles = await fetchAllNewsFromFirestore();
  if (!articles) {
    return 'Tidak dapat memverifikasi keunikan slug. Periksa koneksi Firestore.';
  }

  const clash = articles.find(
    (post) => post.slug === slug && post.id !== excludeId
  );
  if (clash) {
    return `Slug "${slug}" sudah dipakai artikel lain.`;
  }
  return null;
}

async function clearOtherFeatured(
  db: ReturnType<typeof getFirestore>,
  exceptId: string
): Promise<void> {
  const articles = await fetchAllNewsFromFirestore();
  if (!articles) return;

  await Promise.all(
    articles
      .filter((post) => post.isFeatured && post.id !== exceptId)
      .map((post) =>
        updateDoc(doc(db, NEWS_COLLECTION, post.id), {
          isFeatured: false,
          updatedAt: new Date().toISOString(),
        })
      )
  );
}

export async function createNewsArticle(
  input: NewsArticleInput
): Promise<NewsMutationResult> {
  const gate = requireFirestore();
  if (!gate.ok) return gate;

  const slugError = await assertSlugAvailable(input.slug);
  if (slugError) return { ok: false, error: slugError };

  const id = crypto.randomUUID();
  const payload = toFirestorePayload(input);

  try {
    if (input.isFeatured) {
      await clearOtherFeatured(gate.db, id);
    }

    await setDoc(doc(gate.db, NEWS_COLLECTION, id), payload);
    return { ok: true, id, slug: input.slug };
  } catch {
    return {
      ok: false,
      error:
        'Gagal menyimpan artikel. Pastikan Auth/Firestore rules mengizinkan tulis (C03).',
    };
  }
}

export async function updateNewsArticle(
  id: string,
  input: NewsArticleInput
): Promise<NewsMutationResult> {
  const gate = requireFirestore();
  if (!gate.ok) return gate;

  const existing = await getAdminNewsArticleById(id);
  if (!existing) {
    return { ok: false, error: 'Artikel tidak ditemukan.' };
  }

  const slugError = await assertSlugAvailable(input.slug, id);
  if (slugError) return { ok: false, error: slugError };

  const payload = toFirestorePayload(input);

  try {
    if (input.isFeatured) {
      await clearOtherFeatured(gate.db, id);
    }

    await updateDoc(doc(gate.db, NEWS_COLLECTION, id), payload);
    return { ok: true, id, slug: input.slug };
  } catch {
    return {
      ok: false,
      error:
        'Gagal memperbarui artikel. Pastikan Auth/Firestore rules mengizinkan tulis (C03).',
    };
  }
}

export async function deleteNewsArticle(
  id: string
): Promise<NewsMutationResult> {
  const gate = requireFirestore();
  if (!gate.ok) return gate;

  const existing = await getAdminNewsArticleById(id);
  if (!existing) {
    return { ok: false, error: 'Artikel tidak ditemukan.' };
  }

  try {
    await deleteDoc(doc(gate.db, NEWS_COLLECTION, id));
    return { ok: true, id, slug: existing.slug };
  } catch {
    return {
      ok: false,
      error:
        'Gagal menghapus artikel. Pastikan Auth/Firestore rules mengizinkan hapus (C03).',
    };
  }
}

export async function setNewsArticlePublished(
  id: string,
  isPublished: boolean
): Promise<NewsMutationResult> {
  const gate = requireFirestore();
  if (!gate.ok) return gate;

  const existing = await getAdminNewsArticleById(id);
  if (!existing) {
    return { ok: false, error: 'Artikel tidak ditemukan.' };
  }

  try {
    await updateDoc(doc(gate.db, NEWS_COLLECTION, id), {
      isPublished,
      updatedAt: new Date().toISOString(),
    });
    return { ok: true, id, slug: existing.slug };
  } catch {
    return {
      ok: false,
      error: 'Gagal mengubah status terbit. Periksa rules Firestore (C03).',
    };
  }
}
