'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdminSession } from '@/lib/admin-auth';
import { isNewsCategory } from '@/lib/news';
import {
  NEWS_CACHE_TAG,
  createNewsArticle,
  deleteNewsArticle,
  setNewsArticlePublished,
  updateNewsArticle,
  type NewsArticleInput,
} from '@/lib/news-service';
import { slugifyTitle } from '@/lib/slug';
import type { NewsCategory } from '@/types';

export type ActionState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

function invalidateNewsCaches(slug?: string) {
  updateTag(NEWS_CACHE_TAG);
  revalidatePath('/');
  revalidatePath('/berita');
  revalidatePath('/berita/[slug]', 'page');
  if (slug) {
    revalidatePath(`/berita/${slug}`);
  }
}

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function readBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === 'on' || value === 'true' || value === '1';
}

function toIsoPublishedAt(raw: string): string | null {
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return `${raw}T00:00:00.000Z`;
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function parseNewsInput(formData: FormData): {
  input?: NewsArticleInput;
  fieldErrors?: Record<string, string>;
} {
  const title = readString(formData, 'title');
  const slugRaw = readString(formData, 'slug');
  const slug = slugRaw || slugifyTitle(title);
  const excerpt = readString(formData, 'excerpt');
  const content = readString(formData, 'content');
  const thumbnailUrl = readString(formData, 'thumbnailUrl');
  const category = readString(formData, 'category');
  const author = readString(formData, 'author');
  const publishedAtRaw = readString(formData, 'publishedAt');
  const sourceName = readString(formData, 'sourceName');
  const externalUrl = readString(formData, 'externalUrl');
  const mediaTypeRaw = readString(formData, 'mediaType');
  const isFeatured = readBoolean(formData, 'isFeatured');
  const isPublished = readBoolean(formData, 'isPublished');

  const fieldErrors: Record<string, string> = {};

  if (!title) fieldErrors.title = 'Judul wajib diisi.';
  if (!slug) fieldErrors.slug = 'Slug wajib diisi.';
  if (!excerpt) fieldErrors.excerpt = 'Ringkasan wajib diisi.';
  if (!content) fieldErrors.content = 'Konten wajib diisi.';
  if (!thumbnailUrl) fieldErrors.thumbnailUrl = 'URL thumbnail wajib diisi.';
  if (!isNewsCategory(category)) {
    fieldErrors.category = 'Kategori tidak valid.';
  }
  if (!author) fieldErrors.author = 'Penulis wajib diisi.';

  const publishedAt = toIsoPublishedAt(publishedAtRaw);
  if (!publishedAt) {
    fieldErrors.publishedAt = 'Tanggal terbit tidak valid.';
  }

  if (externalUrl && !/^https?:\/\//i.test(externalUrl)) {
    fieldErrors.externalUrl = 'URL eksternal harus diawali http:// atau https://.';
  }

  if (thumbnailUrl && !/^https?:\/\//i.test(thumbnailUrl)) {
    fieldErrors.thumbnailUrl = 'URL thumbnail harus diawali http:// atau https://.';
  }

  let mediaType: 'article' | 'video' | undefined;
  if (mediaTypeRaw === 'article' || mediaTypeRaw === 'video') {
    mediaType = mediaTypeRaw;
  } else if (mediaTypeRaw) {
    fieldErrors.mediaType = 'Tipe media tidak valid.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    input: {
      title,
      slug,
      excerpt,
      content,
      thumbnailUrl,
      category: category as NewsCategory,
      author,
      publishedAt: publishedAt as string,
      isFeatured,
      isPublished,
      mediaType,
      externalUrl: externalUrl || undefined,
      sourceName: sourceName || undefined,
    },
  };
}

export async function createNewsAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession();

  const parsed = parseNewsInput(formData);
  if (!parsed.input) {
    return {
      ok: false,
      error: 'Periksa kembali isian formulir.',
      fieldErrors: parsed.fieldErrors,
    };
  }

  const result = await createNewsArticle(parsed.input);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  invalidateNewsCaches(result.slug);
  redirect('/admin/berita');
}

export async function updateNewsAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession();

  const id = readString(formData, 'id');
  if (!id) {
    return { ok: false, error: 'ID artikel tidak ditemukan.' };
  }

  const parsed = parseNewsInput(formData);
  if (!parsed.input) {
    return {
      ok: false,
      error: 'Periksa kembali isian formulir.',
      fieldErrors: parsed.fieldErrors,
    };
  }

  const result = await updateNewsArticle(id, parsed.input);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  invalidateNewsCaches(result.slug);
  redirect('/admin/berita');
}

export async function deleteNewsAction(formData: FormData): Promise<ActionState> {
  await requireAdminSession();

  const id = readString(formData, 'id');
  if (!id) {
    return { ok: false, error: 'ID artikel tidak ditemukan.' };
  }

  const result = await deleteNewsArticle(id);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  invalidateNewsCaches(result.slug);
  return { ok: true };
}

export async function togglePublishAction(
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession();

  const id = readString(formData, 'id');
  const next = readString(formData, 'nextPublished');
  if (!id || (next !== 'true' && next !== 'false')) {
    return { ok: false, error: 'Permintaan tidak valid.' };
  }

  const result = await setNewsArticlePublished(id, next === 'true');
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  invalidateNewsCaches(result.slug);
  return { ok: true };
}
