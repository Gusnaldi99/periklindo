import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';
import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from 'firebase/firestore/lite';
import { newsPosts } from '@/data/mock-data';
import type { Firestore } from 'firebase-admin/firestore';
import {
  getAdminFirestore,
  isFirebaseAdminConfigured,
} from '@/lib/firebase-admin';
import { getFirebaseApp, isFirebaseConfigured } from '@/lib/firebase';
import {
  DEFAULT_NEWS_AUTHOR,
  DEFAULT_NEWS_CATEGORY,
  getFeaturedNewsPost,
  getNewsBySlug,
  isNewsCategory,
  isNewsPublished,
  makeNewsExcerpt,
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
    const date = (value as { toDate: () => Date }).toDate();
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
    return asNonEmptyString((value as { name: unknown }).name);
  }

  return undefined;
}

function mapFirestoreArticle(id: string, data: FirestoreRecord): NewsPost | null {
  const slug = asNonEmptyString(data.slug);
  const title = asNonEmptyString(data.title);
  const content =
    asNonEmptyString(data.content) ?? asNonEmptyString(data.description);
  const excerpt =
    asNonEmptyString(data.excerpt) ??
    (content ? makeNewsExcerpt(content) : undefined);
  const thumbnailUrl =
    asNonEmptyString(data.thumbnailUrl) ?? asNonEmptyString(data.coverImageUrl);
  const category = isNewsCategory(data.category)
    ? data.category
    : DEFAULT_NEWS_CATEGORY;
  const publishedAt =
    asDateString(data.publishedAt) ?? asDateString(data.updatedAt);
  const author = asAuthorName(data.author) ?? DEFAULT_NEWS_AUTHOR;

  if (!slug || !title || !excerpt || !content || !thumbnailUrl || !publishedAt) {
    return null;
  }

  const mediaType =
    data.mediaType === 'video' || data.mediaType === 'article'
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

/**
 * Baca publik untuk `'use cache'` lewat client SDK saja.
 * Jangan pakai Firebase Admin di sini — Admin SDK memakai `crypto.randomBytes`
 * (auth/gRPC) yang Next Cache Components anggap unstable saat prerender.
 */
async function fetchPublishedNewsFromFirestore(): Promise<NewsPost[] | null> {
  if (!isFirebaseConfigured()) return null;

  const app = getFirebaseApp();
  if (!app) return null;

  try {
    const snapshot = await getDocs(
      query(
        collection(getFirestore(app), NEWS_COLLECTION),
        where('isPublished', '==', true)
      )
    );

    const articles = snapshot.docs
      .map((docSnap) =>
        mapFirestoreArticle(docSnap.id, docSnap.data() as FirestoreRecord)
      )
      .filter((post): post is NewsPost => post !== null);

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

function requireAdminFirestore() {
  if (!isFirebaseConfigured() && !isFirebaseAdminConfigured()) {
    return {
      ok: false as const,
      error:
        'Firebase belum dikonfigurasi. Sambungkan project di C03 sebelum menulis berita.',
    };
  }

  const db = getAdminFirestore();
  if (!db) {
    return {
      ok: false as const,
      error:
        'Firebase Admin belum siap. Pastikan FIREBASE_ADMIN_CREDENTIALS_JSON atau file kredensial lokal tersedia.',
    };
  }

  return { ok: true as const, db };
}

/**
 * Admin Firestore hanya setelah request nyata — hindari prerender + randomBytes.
 */
async function requireRequestTimeAdminFirestore() {
  await connection();
  return requireAdminFirestore();
}

function toFirestorePayload(input: NewsArticleInput): FirestoreRecord {
  const payload: FirestoreRecord = {
    title: input.title.trim(),
    slug: input.slug.trim(),
    excerpt: input.excerpt.trim(),
    content: input.content.trim(),
    thumbnailUrl: input.thumbnailUrl.trim(),
    category: input.category || DEFAULT_NEWS_CATEGORY,
    author: (input.author || DEFAULT_NEWS_AUTHOR).trim(),
    publishedAt: input.publishedAt,
    isFeatured: input.isFeatured === true,
    isPublished: input.isPublished,
    updatedAt: new Date().toISOString(),
  };

  // C06: jangan tulis mediaType 'video' dari alur baru; biarkan nilai lama jika masih ada.
  if (input.mediaType === 'article' || input.mediaType === 'video') {
    payload.mediaType = input.mediaType;
  }
  if (input.externalUrl?.trim()) payload.externalUrl = input.externalUrl.trim();
  if (input.sourceName?.trim()) payload.sourceName = input.sourceName.trim();

  return payload;
}

async function fetchAllNewsFromFirestore(): Promise<NewsPost[] | null> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return null;

  try {
    const snapshot = await gate.db.collection(NEWS_COLLECTION).get();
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
  if (!isFirebaseConfigured() && !isFirebaseAdminConfigured()) {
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
        'Gagal membaca koleksi berita dari Firestore. Periksa Admin credentials dan rules (C03).',
    };
  }

  return { articles, source: 'firestore' };
}

export async function getAdminNewsArticleById(
  id: string
): Promise<NewsPost | null> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return null;

  try {
    const snap = await gate.db.collection(NEWS_COLLECTION).doc(id).get();
    if (!snap.exists) return null;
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

/** Buat slug unik tanpa input manual (C06) — base, base-2, base-3, … */
async function resolveUniqueSlug(
  baseSlug: string,
  excludeId?: string
): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  const base = baseSlug.trim();
  if (!base) {
    return { ok: false, error: 'Slug tidak valid.' };
  }

  const articles = await fetchAllNewsFromFirestore();
  if (!articles) {
    return {
      ok: false,
      error:
        'Tidak dapat memverifikasi keunikan slug. Periksa koneksi Firestore.',
    };
  }

  const taken = new Set(
    articles
      .filter((post) => post.id !== excludeId)
      .map((post) => post.slug)
  );

  if (!taken.has(base)) {
    return { ok: true, slug: base };
  }

  for (let n = 2; n <= 50; n += 1) {
    const candidate = `${base}-${n}`;
    if (!taken.has(candidate)) {
      return { ok: true, slug: candidate };
    }
  }

  return {
    ok: false,
    error: `Tidak menemukan slug unik untuk "${base}". Ubah judul sedikit.`,
  };
}

async function clearOtherFeatured(
  db: Firestore,
  exceptId: string
): Promise<void> {
  const articles = await fetchAllNewsFromFirestore();
  if (!articles) return;

  await Promise.all(
    articles
      .filter((post) => post.isFeatured && post.id !== exceptId)
      .map((post) =>
        db.collection(NEWS_COLLECTION).doc(post.id).update({
          isFeatured: false,
          updatedAt: new Date().toISOString(),
        })
      )
  );
}

export async function createNewsArticle(
  input: NewsArticleInput
): Promise<NewsMutationResult> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return gate;

  const unique = await resolveUniqueSlug(input.slug);
  if (!unique.ok) return unique;

  const id = crypto.randomUUID();
  const resolvedInput = { ...input, slug: unique.slug };
  const payload = toFirestorePayload(resolvedInput);

  try {
    if (resolvedInput.isFeatured) {
      await clearOtherFeatured(gate.db, id);
    }

    await gate.db.collection(NEWS_COLLECTION).doc(id).set(payload);
    return { ok: true, id, slug: unique.slug };
  } catch {
    return {
      ok: false,
      error:
        'Gagal menyimpan artikel. Pastikan Firebase Admin credentials valid (C03).',
    };
  }
}

export async function updateNewsArticle(
  id: string,
  input: NewsArticleInput
): Promise<NewsMutationResult> {
  const gate = await requireRequestTimeAdminFirestore();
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

    await gate.db.collection(NEWS_COLLECTION).doc(id).update(payload);
    return { ok: true, id, slug: input.slug };
  } catch {
    return {
      ok: false,
      error:
        'Gagal memperbarui artikel. Pastikan Firebase Admin credentials valid (C03).',
    };
  }
}

export async function deleteNewsArticle(
  id: string
): Promise<NewsMutationResult> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return gate;

  const existing = await getAdminNewsArticleById(id);
  if (!existing) {
    return { ok: false, error: 'Artikel tidak ditemukan.' };
  }

  try {
    await gate.db.collection(NEWS_COLLECTION).doc(id).delete();
    return { ok: true, id, slug: existing.slug };
  } catch {
    return {
      ok: false,
      error:
        'Gagal menghapus artikel. Pastikan Firebase Admin credentials valid (C03).',
    };
  }
}

export async function setNewsArticlePublished(
  id: string,
  isPublished: boolean
): Promise<NewsMutationResult> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return gate;

  const existing = await getAdminNewsArticleById(id);
  if (!existing) {
    return { ok: false, error: 'Artikel tidak ditemukan.' };
  }

  try {
    await gate.db.collection(NEWS_COLLECTION).doc(id).update({
      isPublished,
      updatedAt: new Date().toISOString(),
    });
    return { ok: true, id, slug: existing.slug };
  } catch {
    return {
      ok: false,
      error: 'Gagal mengubah status terbit. Periksa Firebase Admin (C03).',
    };
  }
}
