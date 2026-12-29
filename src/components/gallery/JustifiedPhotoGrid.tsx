'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'motion/react';
import { ZoomIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GalleryPhoto } from '@/types';
import { isRemoteGalleryImage, resolveGalleryImageSrc } from './utils';

interface JustifiedPhotoGridProps {
  photos: GalleryPhoto[];
  albumTitle: string;
  showSubGroupBadge?: boolean;
  onPhotoClick: (index: number) => void;
}

interface LayoutItem {
  photo: GalleryPhoto;
  index: number;
  aspectRatio: number;
  width: number;
}

interface LayoutRow {
  items: LayoutItem[];
  height: number;
  isLastIncompleteRow: boolean;
}

function getSafeAspectRatio(photo: GalleryPhoto): number {
  if (photo.width > 0 && photo.height > 0) {
    const ratio = photo.width / photo.height;
    return Math.max(0.45, Math.min(2.8, ratio));
  }
  return 4 / 3;
}

function getGridMetrics(containerWidth: number): { targetHeight: number; gap: number } {
  if (containerWidth < 640) {
    return { targetHeight: 150, gap: 6 };
  }
  if (containerWidth < 1024) {
    return { targetHeight: 185, gap: 8 };
  }
  return { targetHeight: 240, gap: 8 };
}

function computeJustifiedRows(
  photos: GalleryPhoto[],
  containerWidth: number
): LayoutRow[] {
  if (containerWidth <= 0 || photos.length === 0) {
    return [];
  }

  const { targetHeight, gap } = getGridMetrics(containerWidth);
  const rows: LayoutRow[] = [];

  let currentItems: Array<{ photo: GalleryPhoto; index: number; aspectRatio: number }> = [];
  let sumAspectRatio = 0;

  for (let i = 0; i < photos.length; i += 1) {
    const photo = photos[i];
    const aspectRatio = getSafeAspectRatio(photo);

    currentItems.push({ photo, index: i, aspectRatio });
    sumAspectRatio += aspectRatio;

    const totalGap = gap * Math.max(0, currentItems.length - 1);
    const availableWidth = Math.max(1, containerWidth - totalGap);
    const naturalRowWidth = sumAspectRatio * targetHeight;

    // On narrow mobile screens, try to keep at least 2 photos per row when possible
    const minItemsMet = containerWidth >= 640 || currentItems.length >= 2 || naturalRowWidth >= availableWidth * 1.15;

    if (naturalRowWidth >= availableWidth && minItemsMet) {
      const rowHeight = availableWidth / sumAspectRatio;
      rows.push({
        height: rowHeight,
        isLastIncompleteRow: false,
        items: currentItems.map((item) => ({
          ...item,
          width: rowHeight * item.aspectRatio,
        })),
      });
      currentItems = [];
      sumAspectRatio = 0;
    }
  }

  if (currentItems.length > 0) {
    const totalGap = gap * Math.max(0, currentItems.length - 1);
    const availableWidth = Math.max(1, containerWidth - totalGap);
    const maxRowHeight = availableWidth / sumAspectRatio;
    // Keep incomplete last row at targetHeight so 1-2 photos don't stretch excessively
    const rowHeight = Math.min(targetHeight, maxRowHeight);

    rows.push({
      height: rowHeight,
      isLastIncompleteRow: true,
      items: currentItems.map((item) => ({
        ...item,
        width: rowHeight * item.aspectRatio,
      })),
    });
  }

  return rows;
}

export default function JustifiedPhotoGrid({
  photos,
  albumTitle,
  showSubGroupBadge = false,
  onPhotoClick,
}: JustifiedPhotoGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateWidth = () => {
      const nextWidth = Math.floor(node.getBoundingClientRect().width);
      setContainerWidth((prev) => (prev !== nextWidth ? nextWidth : prev));
    };

    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = Math.floor(entry.contentRect.width);
      setContainerWidth((prev) => (prev !== nextWidth ? nextWidth : prev));
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const rows = useMemo(
    () => computeJustifiedRows(photos, containerWidth),
    [photos, containerWidth]
  );

  // SSR / pre-measurement fallback: proportional flex rows without cropping
  if (containerWidth <= 0) {
    return (
      <div
        ref={containerRef}
        className="flex flex-wrap gap-1.5 sm:gap-2"
      >
        {photos.map((photo, index) => {
          const ratio = getSafeAspectRatio(photo);
          const photoLabel = photo.subGroup
            ? `${albumTitle} • ${photo.subGroup} • Foto ${index + 1}`
            : `${albumTitle} • Foto ${index + 1}`;

          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => onPhotoClick(index)}
              aria-label={`Buka pratinjau ${photoLabel}`}
              style={{
                flexGrow: ratio,
                flexBasis: `${Math.round(ratio * 200)}px`,
                maxWidth: `${Math.round(ratio * 280)}px`,
                aspectRatio: `${photo.width || 4} / ${photo.height || 3}`,
                contentVisibility: 'auto',
                containIntrinsicSize: 'auto 200px',
              }}
              className="group relative overflow-hidden rounded-lg bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
            >
              <Image
                src={resolveGalleryImageSrc(photo.src)}
                alt={photoLabel}
                fill
                quality={70}
                decoding="async"
                loading={index < 6 ? 'eager' : 'lazy'}
                unoptimized={isRemoteGalleryImage(resolveGalleryImageSrc(photo.src))}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={cn(
                  'object-cover transition-transform duration-300 ease-out',
                  !shouldReduceMotion && 'group-hover:scale-[1.03]'
                )}
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5 sm:gap-2">
      {rows.map((row, rowIndex) => (
        <div
          key={`row-${rowIndex}-${row.items[0]?.photo.id ?? rowIndex}`}
          className="flex items-stretch gap-1.5 sm:gap-2"
          style={{ height: `${row.height}px` }}
        >
          {row.items.map(({ photo, index, width }) => {
            const photoLabel = photo.subGroup
              ? `${albumTitle} • ${photo.subGroup} • Foto ${index + 1}`
              : `${albumTitle} • Foto ${index + 1}`;
            const roundedWidth = Math.max(1, Math.round(width));
            const roundedHeight = Math.max(1, Math.round(row.height));

            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => onPhotoClick(index)}
                aria-label={`Buka pratinjau ${photoLabel}`}
                style={{
                  width: `${width}px`,
                  height: `${row.height}px`,
                  flexShrink: 0,
                  contentVisibility: 'auto',
                  containIntrinsicSize: `${roundedWidth}px ${roundedHeight}px`,
                }}
                className="group relative overflow-hidden rounded-lg bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
              >
                <Image
                  src={resolveGalleryImageSrc(photo.src)}
                  alt={photoLabel}
                  fill
                  quality={70}
                  decoding="async"
                  loading={index < 6 ? 'eager' : 'lazy'}
                  unoptimized={isRemoteGalleryImage(resolveGalleryImageSrc(photo.src))}
                  sizes={`${Math.max(160, Math.ceil(width))}px`}
                  className={cn(
                    'object-cover transition-transform duration-300 ease-out',
                    !shouldReduceMotion && 'group-hover:scale-[1.03]'
                  )}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-navy/20 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200" />

                <span className="pointer-events-none absolute top-2 right-2 w-8 h-8 rounded-full bg-navy/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200">
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </span>

                {showSubGroupBadge && photo.subGroup ? (
                  <span className="pointer-events-none absolute bottom-2 left-2 text-[10px] font-bold uppercase tracking-wider bg-navy/80 text-white px-2 py-0.5 rounded-md border border-white/15 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200">
                    {photo.subGroup}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
