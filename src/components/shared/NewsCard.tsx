import Image from 'next/image';
import Link from 'next/link';
import { Clock, Play } from 'lucide-react';
import { estimateReadMinutes, formatDateId } from '@/lib/content';
import { cn } from '@/lib/utils';
import type { NewsPost } from '@/types';

interface NewsCardProps {
  post: NewsPost;
  variant?: 'default' | 'featured';
  preferInternal?: boolean;
  /** Override next/image sizes (e.g. 4-col homepage grid). */
  imageSizes?: string;
}

function PlayOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-navy/25 group-hover:bg-navy/40 transition-colors duration-200">
      <span
        className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-electric shadow-lg group-hover:scale-105 transition-transform duration-200"
        aria-hidden="true"
      >
        <Play className="h-6 w-6 ml-0.5 fill-current" />
      </span>
    </div>
  );
}

export default function NewsCard({
  post,
  variant = 'default',
  preferInternal = false,
  imageSizes,
}: NewsCardProps) {
  const formattedDate = formatDateId(post.publishedAt);
  const isExternal = !preferInternal && Boolean(post.externalUrl);
  const isVideo = post.mediaType === 'video';
  const href = isExternal ? (post.externalUrl as string) : `/berita/${post.slug}`;
  const readMinutes = estimateReadMinutes(post);
  const ctaLabel = preferInternal
    ? isVideo
      ? 'Tonton selengkapnya'
      : 'Baca selengkapnya'
    : isVideo
      ? `Tonton di ${post.sourceName ?? 'YouTube'}`
      : `Baca di ${post.sourceName ?? 'sumber'}`;
  const defaultSizes =
    variant === 'featured'
      ? '(max-width: 768px) 100vw, 50vw'
      : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw';
  const sizes = imageSizes ?? defaultSizes;
  const className = cn(
    'group h-full bg-white border border-slate-200 rounded-xl overflow-hidden',
    'hover:shadow-xl hover:border-slate-300 hover:-translate-y-1.5',
    'transition-all duration-200 ease-out',
    variant === 'featured' ? 'grid md:grid-cols-2' : 'flex flex-col'
  );

  const body =
    variant === 'featured' ? (
      <>
        <div className="relative aspect-video md:aspect-auto md:h-full md:min-h-[280px] overflow-hidden bg-slate-100">
          <Image
            src={post.thumbnailUrl}
            alt={post.title}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </div>

        <div className="p-6 lg:p-8 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-block text-xs font-semibold text-white bg-electric px-2.5 py-1 rounded-md">
              {post.category}
            </span>
            {post.sourceName ? (
              <span className="inline-block text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                {post.sourceName}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {readMinutes} mnt baca
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-2 font-medium">{formattedDate}</p>

          <h3 className="text-xl lg:text-2xl font-bold text-navy leading-snug mb-3 line-clamp-2 group-hover:text-electric transition-colors duration-150">
            {post.title}
          </h3>

          <p className="text-sm md:text-base text-slate-500 leading-relaxed line-clamp-3 mb-5">
            {post.excerpt}
          </p>

          <span className="inline-flex items-center text-sm font-semibold text-electric">
            {ctaLabel} &rarr;
          </span>
        </div>
      </>
    ) : (
      <>
        <div className="relative aspect-video overflow-hidden bg-slate-100 shrink-0">
          <Image
            src={post.thumbnailUrl}
            alt={post.title}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
          {isVideo ? <PlayOverlay /> : null}
        </div>

        <div className="p-5 lg:p-6 flex flex-col flex-1 justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-block text-xs font-semibold text-white bg-electric px-2.5 py-1 rounded-md">
                {post.category}
              </span>
              {post.sourceName ? (
                <span className="inline-block text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                  {post.sourceName}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {readMinutes} mnt baca
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-2 font-medium">{formattedDate}</p>

            <h3 className="text-base font-bold text-navy leading-snug line-clamp-2 mb-2 group-hover:text-electric transition-colors duration-150">
              {post.title}
            </h3>

            <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">
              {post.excerpt}
            </p>
          </div>

          <span className="inline-flex items-center text-sm font-semibold text-electric">
            {ctaLabel} &rarr;
          </span>
        </div>
      </>
    );

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${post.title}. ${ctaLabel}, buka di tab baru`}
        className={className}
      >
        {body}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {body}
    </Link>
  );
}
