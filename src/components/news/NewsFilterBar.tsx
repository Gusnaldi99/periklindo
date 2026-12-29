'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NewsPost } from '@/types';
import NewsCard from '@/components/shared/NewsCard';

const PAGE_SIZE = 6;

interface NewsFilterBarProps {
  posts: NewsPost[];
  featuredId?: string;
}

export default function NewsFilterBar({ posts, featuredId }: NewsFilterBarProps) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const shouldReduceMotion = useReducedMotion();

  const normalizedQuery = query.trim().toLowerCase();
  const isFiltering = normalizedQuery.length > 0;

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (!isFiltering && featuredId && post.id === featuredId) return false;
      if (!normalizedQuery) return true;
      const haystack = `${post.title} ${post.excerpt}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [posts, normalizedQuery, isFiltering, featuredId]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visiblePosts = filteredPosts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <section id="arsip-berita" className="py-16 md:py-20 bg-surface-sky">
      <div className="container-main">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-navy mb-2">Arsip Berita</h2>
          <span className="block h-0.5 w-12 rounded-full bg-gradient-to-r from-electric to-teal mb-3" />
          <p className="text-sm text-slate-500 max-w-2xl">
            Cari artikel berdasarkan judul atau deskripsi.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-10">
          <label htmlFor="news-search" className="relative flex-1">
            <span className="sr-only">Cari berita</span>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="news-search"
              name="q"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Cari judul atau deskripsi…"
              className="w-full h-12 pl-11 pr-11 rounded-xl border border-sky-200/80 bg-white/95 text-sm text-navy placeholder:text-slate-400 shadow-sm shadow-navy/[0.04] focus:border-electric focus:ring-4 focus:ring-electric/15 outline-none transition-[box-shadow,border-color] duration-200"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setPage(1);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full text-slate-400 hover:text-navy hover:bg-slate-100"
                aria-label="Hapus pencarian"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </label>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${normalizedQuery}-${currentPage}`}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {visiblePosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visiblePosts.map((post) => (
                  <NewsCard
                    key={post.id}
                    post={post}
                    preferInternal
                    imageSizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-sky-200/90 bg-white/95 px-6 py-16 text-center">
                <p className="text-sm font-semibold text-navy mb-1">
                  Tidak ada artikel yang cocok
                </p>
                <p className="text-sm text-slate-500">
                  Ubah kata kunci pencarian.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {totalPages > 1 ? (
          <div className="mt-10 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;
              const isActive = pageNumber === currentPage;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setPage(pageNumber)}
                  className={cn(
                    'min-w-[44px] min-h-[44px] rounded-xl text-sm font-bold border transition-colors duration-150',
                    isActive
                      ? 'bg-navy text-white border-navy'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-navy hover:text-navy'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {pageNumber}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
