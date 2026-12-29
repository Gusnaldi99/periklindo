'use client';

import Link from 'next/link';
import { Newspaper, ArrowRight } from 'lucide-react';
import type { NewsPost } from '@/types';
import SectionHeader from '@/components/shared/SectionHeader';
import ScrollReveal from '@/components/shared/ScrollReveal';
import NewsCard from '@/components/shared/NewsCard';

interface LatestNewsProps {
  posts: NewsPost[];
}

export default function LatestNews({ posts }: LatestNewsProps) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="py-16 md:py-24 bg-surface-sky border-b border-surface-border">
      <div className="container-main">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold bg-blue-100 text-electric border border-blue-200 mb-3">
                <Newspaper className="w-3.5 h-3.5 text-electric" />
                Warta & Publikasi Kebijakan
              </div>
              <SectionHeader
                title="Warta Terkini & Analisis Regulasi Industri"
                subtitle="Sorotan berita terbaru PERIKLINDO seputar agenda asosiasi, kebijakan, dan liputan industri EV."
              />
            </div>

            <Link
              href="/berita"
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-electric hover:text-electric-hover transition-colors min-h-[44px]"
            >
              <span>Arsip Berita Lengkap</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {posts.map((post, index) => (
            <ScrollReveal key={post.id} delay={100 + index * 80} className="h-full">
              <NewsCard
                post={post}
                preferInternal
                imageSizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
