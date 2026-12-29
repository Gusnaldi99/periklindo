'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import {
  Share2,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import type { SocialMediaPost } from '@/types';
import SectionHeader from '@/components/shared/SectionHeader';
import ScrollReveal from '@/components/shared/ScrollReveal';

interface SocialMediaFeedProps {
  posts: SocialMediaPost[];
}

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function getPlatformIcon(platform: SocialMediaPost['platform']) {
  if (platform === 'Instagram') {
    return <InstagramIcon className="w-4 h-4 text-pink-400" />;
  }
  return <Share2 className="w-4 h-4 text-white" />;
}

export default function SocialMediaFeed({ posts }: SocialMediaFeedProps) {
  const activePosts = posts.filter((p) => p.isActive).slice(0, 4);

  return (
    <section className="py-16 md:py-24 bg-surface-ice border-b border-surface-border">
      <div className="container-main">
        {/* Header */}
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold bg-blue-100 text-electric border border-blue-200 mb-3">
                <Share2 className="w-3.5 h-3.5 text-electric" />
                Dokumentasi Kegiatan Nyata & Media
              </div>
              <SectionHeader
                title="Aktivitas Lapangan & Kanal Media Resmi"
                subtitle="Dokumentasi agenda asosiasi, audiensi kementerian, siaran langsung konferensi, dan edukasi publik yang dikurasi dari kanal Instagram resmi PERIKLINDO."
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://www.instagram.com/periklindo"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/95 border border-sky-200/80 rounded-xl text-xs font-bold text-slate-700 hover:text-pink-600 hover:border-pink-300 transition-all shadow-2xs"
              >
                <InstagramIcon className="w-3.5 h-3.5 text-pink-500" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </ScrollReveal>

        {/* Grid of Real Documentation Photos with Overlay Captions */}
        <div
          className={
            activePosts.length <= 2
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'
          }
        >
          {activePosts.map((post, index) => {
            const formattedDate = new Date(post.postedAt).toLocaleDateString(
              'id-ID',
              {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }
            );

            return (
              <ScrollReveal
                key={post.id}
                delay={index * 100}
                className="h-full"
              >
                <a
                  href={post.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex flex-col h-full bg-slate-900 border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-2xl hover:border-electric/50 transition-all duration-300"
                >
                  {/* Visual Media with Real Photos */}
                  <div className="relative aspect-square w-full overflow-hidden bg-slate-950">
                    <Image
                      src={post.mediaUrl}
                      alt={post.caption}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                    />

                    {/* Gradient Overlay for Text Readability — taller fade so 5-line captions stay legible */}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-transparent opacity-90 group-hover:opacity-95 transition-opacity" />

                    {/* Platform Badge on Top Right */}
                    <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-navy/85 text-white backdrop-blur-md border border-white/20 shadow-md">
                      {getPlatformIcon(post.platform)}
                      <span>{post.platform}</span>
                    </div>

                    {/* Overlay Caption & Meta at Bottom */}
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 z-10 flex flex-col justify-end text-white">
                      <div className="flex items-center gap-1.5 text-[11px] text-cyan-300 font-semibold mb-2">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formattedDate}</span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed line-clamp-4 sm:line-clamp-5 mb-3 group-hover:text-white transition-colors">
                        {post.caption}
                      </p>

                      <div className="flex items-center justify-between shrink-0 pt-2.5 border-t border-white/20 text-[11px] font-bold text-cyan-300 group-hover:text-white transition-colors">
                        <span>Buka Dokumentasi</span>
                        <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                </a>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
