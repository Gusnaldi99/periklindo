'use client';

import Image from 'next/image';
import { CheckCircle2, FolderOpen, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GalleryAlbumSummary } from '@/types';
import {
  formatSubGroupRange,
  isRemoteGalleryImage,
  resolveGalleryImageSrc,
} from './utils';

interface AlbumCardProps {
  album: GalleryAlbumSummary;
  isSelected: boolean;
  priority: boolean;
  shouldReduceMotion: boolean | null;
  onSelect: (slug: string) => void;
}

export default function AlbumCard({
  album,
  isSelected,
  priority,
  shouldReduceMotion,
  onSelect,
}: AlbumCardProps) {
  const hasSubGroups = Boolean(album.subGroups && album.subGroups.length > 0);
  const subGroupRange = album.subGroups ? formatSubGroupRange(album.subGroups) : '';
  const coverSrc = resolveGalleryImageSrc(album.coverImageUrl);

  return (
    <button
      id={`album-tab-${album.slug}`}
      type="button"
      role="tab"
      aria-selected={isSelected}
      aria-controls="album-photo-panel"
      onClick={() => onSelect(album.slug)}
      className={cn(
        'group text-left rounded-2xl overflow-hidden bg-white/95 border transition-all duration-200 min-h-[44px] flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
        isSelected
          ? 'border-electric ring-2 ring-electric/25 shadow-md'
          : 'border-sky-200/80 shadow-sm shadow-navy/[0.04] hover:border-sky-300 hover:shadow-md'
      )}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <Image
          src={coverSrc}
          alt={`Sampul album ${album.title}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized={isRemoteGalleryImage(coverSrc)}
          priority={priority}
          className={cn(
            'object-cover object-center transition-transform duration-300 ease-out',
            !shouldReduceMotion && 'group-hover:scale-[1.03]'
          )}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/20 via-transparent to-transparent" />

        <span className="absolute top-2.5 left-2.5 inline-flex items-center text-[11px] font-extrabold bg-navy/85 text-white px-2.5 py-1 rounded-full shadow-sm backdrop-blur-xs">
          {album.year}
        </span>

        {isSelected ? (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 text-[11px] font-bold bg-white/95 text-navy px-2.5 py-1 rounded-full shadow-sm border border-electric/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-electric" aria-hidden="true" />
            Aktif
          </span>
        ) : null}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <h3
            className={cn(
              'text-base font-bold leading-snug mb-1.5 transition-colors line-clamp-2',
              isSelected ? 'text-electric' : 'text-navy group-hover:text-electric'
            )}
          >
            {album.title}
          </h3>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-semibold text-navy">
              {album.photoCount.toLocaleString('id-ID')} Foto
            </span>
            <span className="text-slate-300" aria-hidden="true">
              •
            </span>
            <span>{album.category}</span>
            {album.location ? (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  •
                </span>
                <span className="inline-flex items-center gap-1 truncate max-w-full">
                  <MapPin className="w-3 h-3 text-teal shrink-0" aria-hidden="true" />
                  <span className="truncate">{album.location}</span>
                </span>
              </>
            ) : null}
          </div>
        </div>

        {hasSubGroups && album.subGroups ? (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-medium shrink-0">
              <FolderOpen className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {album.subGroups.length} Rangkaian
            </span>
            <span className="font-semibold text-navy truncate text-right">
              {subGroupRange}
            </span>
          </div>
        ) : null}
      </div>
    </button>
  );
}
