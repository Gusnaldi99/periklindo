import type { NewsCategory, NewsPost } from '@/types';

export const NEWS_CATEGORIES: NewsCategory[] = [
  'Kegiatan PERIKLINDO',
  'Industri EV',
  'Kebijakan & Regulasi',
  'Kerja Sama',
  'Siaran Pers Resmi',
];

/** Default internal setelah C06 — tidak lagi diisi dari form admin. */
export const DEFAULT_NEWS_CATEGORY: NewsCategory = 'Kegiatan PERIKLINDO';
export const DEFAULT_NEWS_AUTHOR = 'Sekretariat PERIKLINDO';

export function isNewsCategory(value: unknown): value is NewsCategory {
  return typeof value === 'string' && NEWS_CATEGORIES.includes(value as NewsCategory);
}

/**
 * Potong deskripsi jadi excerpt kartu (~160 karakter), tanpa memotong kata kasar.
 * Prefer paragraf pertama jika ada.
 */
export function makeNewsExcerpt(description: string, maxLength = 160): string {
  const trimmed = description.trim();
  if (!trimmed) return '';

  const firstParagraph = trimmed.split(/\n\n+/)[0]?.trim() ?? trimmed;
  const source = firstParagraph.replace(/\s+/g, ' ');

  if (source.length <= maxLength) return source;

  const sliced = source.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut =
    lastSpace > Math.floor(maxLength * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.trimEnd()}…`;
}

/** Mock tanpa `isPublished` dianggap published. Draft eksplisit disembunyikan dari publik. */
export function isNewsPublished(post: Pick<NewsPost, 'isPublished'>): boolean {
  return post.isPublished !== false;
}

/** Konten resmi asosiasi (bukan liputan media eksternal). */
export function isOfficialPeriklindoNews(post: NewsPost): boolean {
  return post.sourceName === 'PERIKLINDO' || !post.externalUrl;
}

/**
 * Empat sorotan beranda — selalu yang paling baru dulu.
 * Jika ada konten resmi dalam jendela ~60 hari, utamakan slot itu
 * lalu isi sisa dengan berita terbaru lain agar grid tidak basi.
 */
export function getHomepageNewsHighlights(
  posts: NewsPost[],
  limit = 4,
  recentWindowDays = 60
): NewsPost[] {
  if (posts.length === 0) return [];

  const byDateDesc = [...posts].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );

  const newest = byDateDesc[0];
  const newestTime = new Date(newest.publishedAt).getTime();
  const windowMs = recentWindowDays * 24 * 60 * 60 * 1000;

  const inWindow = byDateDesc.filter(
    (post) => newestTime - new Date(post.publishedAt).getTime() <= windowMs
  );
  const outsideWindow = byDateDesc.filter(
    (post) => newestTime - new Date(post.publishedAt).getTime() > windowMs
  );

  const pickOfficialFirst = (pool: NewsPost[]) => [
    ...pool.filter(isOfficialPeriklindoNews),
    ...pool.filter((post) => !isOfficialPeriklindoNews(post)),
  ];

  const selected = [
    ...pickOfficialFirst(inWindow),
    ...pickOfficialFirst(outsideWindow),
  ].slice(0, limit);

  return selected.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getNewsBySlug(posts: NewsPost[], slug: string): NewsPost | undefined {
  return posts.find((post) => post.slug === slug);
}

export function getRelatedNews(
  posts: NewsPost[],
  slug: string,
  limit = 3
): NewsPost[] {
  const current = getNewsBySlug(posts, slug);
  const pool = posts.filter((post) => post.slug !== slug);

  if (!current) return pool.slice(0, limit);

  return [...pool]
    .sort((a, b) => {
      const categoryRank =
        Number(b.category === current.category) -
        Number(a.category === current.category);
      if (categoryRank !== 0) return categoryRank;
      return b.publishedAt.localeCompare(a.publishedAt);
    })
    .slice(0, limit);
}

export function getAllNewsSlugs(posts: NewsPost[]) {
  return posts.map((post) => post.slug);
}

export function getFeaturedNewsPost(posts: NewsPost[]): NewsPost | undefined {
  return posts.find((post) => post.isFeatured) ?? posts[0];
}

export function getSupportingNewsPosts(
  posts: NewsPost[],
  featuredId?: string,
  limit = 4
): NewsPost[] {
  return posts
    .filter((post) => post.id !== featuredId)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}
