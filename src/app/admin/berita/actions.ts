'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdminSession } from '@/lib/admin-auth';
import {
  DEFAULT_NEWS_AUTHOR,
  DEFAULT_NEWS_CATEGORY,
  makeNewsExcerpt,
} from '@/lib/news';
import {
  NEWS_CACHE_TAG,
  createNewsArticle,
  deleteNewsArticle,
  getAdminNewsArticleById,
  setNewsArticlePublished,
  updateNewsArticle,
  type NewsArticleInput,
} from '@/lib/news-service';
import { slugifyTitle } from '@/lib/slug';
import {
  THUMBNAIL_HOST_ERROR_MESSAGE,
  isAcceptableNewsThumbnailUrl,
} from '@/lib/media-url';
import type { NewsPost } from '@/types';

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

function todayIsoDate(): string {
  return `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;
}

/**
 * C06: form hanya Judul + Deskripsi + Foto (+ Terbitkan).
 * Field sekunder diisi default / dipertahankan dari dokumen lama.
 */
function parseSimplifiedNewsInput(
  formData: FormData,
  existing?: NewsPost | null
): {
  input?: NewsArticleInput;
  fieldErrors?: Record<string, string>;
} {
  const title = readString(formData, 'title');
  const description =
    readString(formData, 'description') || readString(formData, 'content');
  const thumbnailUrl = readString(formData, 'thumbnailUrl');
  const isPublished = readBoolean(formData, 'isPublished');

  const fieldErrors: Record<string, string> = {};

  if (!title) fieldErrors.title = 'Judul wajib diisi.';
  if (!description) fieldErrors.description = 'Deskripsi wajib diisi.';
  if (!thumbnailUrl) {
    fieldErrors.thumbnailUrl =
      'Foto wajib diisi (unggah file atau tempel URL).';
  } else if (!isAcceptableNewsThumbnailUrl(thumbnailUrl)) {
    fieldErrors.thumbnailUrl = THUMBNAIL_HOST_ERROR_MESSAGE;
  }

  const slugBase = slugifyTitle(title);
  if (!existing && !slugBase) {
    fieldErrors.title = 'Judul harus menghasilkan slug URL yang valid.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const content = description;
  const excerpt = makeNewsExcerpt(description);

  if (existing) {
    return {
      input: {
        title,
        slug: existing.slug || slugBase,
        excerpt,
        content,
        thumbnailUrl,
        category: existing.category || DEFAULT_NEWS_CATEGORY,
        author: existing.author || DEFAULT_NEWS_AUTHOR,
        publishedAt: existing.publishedAt || todayIsoDate(),
        isFeatured: existing.isFeatured === true,
        isPublished,
        mediaType: existing.mediaType,
        externalUrl: existing.externalUrl,
        sourceName: existing.sourceName,
      },
    };
  }

  return {
    input: {
      title,
      slug: slugBase,
      excerpt,
      content,
      thumbnailUrl,
      category: DEFAULT_NEWS_CATEGORY,
      author: DEFAULT_NEWS_AUTHOR,
      publishedAt: todayIsoDate(),
      isFeatured: false,
      isPublished,
    },
  };
}

export async function createNewsAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession();

  const parsed = parseSimplifiedNewsInput(formData);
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

  const existing = await getAdminNewsArticleById(id);
  if (!existing) {
    return { ok: false, error: 'Artikel tidak ditemukan.' };
  }

  const parsed = parseSimplifiedNewsInput(formData, existing);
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
