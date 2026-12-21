'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import { youtubeNocookieEmbedUrl } from '@/lib/youtube';
import SafeMediaImage from '@/components/shared/SafeMediaImage';

interface YouTubeEmbedProps {
  videoId: string;
  title: string;
  thumbnailUrl: string;
}

/**
 * Facade thumbnail → iframe on click (LCP lebih ringan, tanpa autoplay).
 */
export default function YouTubeEmbed({
  videoId,
  title,
  thumbnailUrl,
}: YouTubeEmbedProps) {
  const [active, setActive] = useState(false);
  const embedSrc = youtubeNocookieEmbedUrl(videoId);

  if (active) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-black">
        <iframe
          src={embedSrc}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-left"
      aria-label={`Putar video: ${title}`}
    >
      <SafeMediaImage
        src={thumbnailUrl}
        alt=""
        fill
        priority
        sizes="(max-width: 1200px) 100vw, 1120px"
        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-navy/30 transition-colors group-hover:bg-navy/40">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-electric shadow-lg transition-transform duration-200 group-hover:scale-105">
          <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}
