import { newsPosts } from '@/data/mock-data';
import type { NewsPost } from '@/types';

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
  posts: NewsPost[] = newsPosts,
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

export function getNewsBySlug(slug: string): NewsPost | undefined {
  return newsPosts.find((post) => post.slug === slug);
}

export function getRelatedNews(slug: string, limit = 3): NewsPost[] {
  const current = getNewsBySlug(slug);
  const pool = newsPosts.filter((post) => post.slug !== slug);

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

export function getAllNewsSlugs() {
  return newsPosts.map((post) => post.slug);
}
