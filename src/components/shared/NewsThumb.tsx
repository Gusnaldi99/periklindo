'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import SafeMediaImage from '@/components/shared/SafeMediaImage';

interface NewsThumbProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  tone?: 'light' | 'dark';
  /**
   * `auto`: foto yang rasionya dekat bingkai di-cover;
   * unggahan kotak/potret tampil utuh.
   * `cover`: selalu isi bingkai (thumb kecil).
   */
  fit?: 'auto' | 'cover' | 'contain';
  children?: ReactNode;
}

/** Selisih rasio di bawah ini masih aman di-crop tipis. */
const COVER_RATIO_TOLERANCE = 0.18;

function ratiosAreClose(
  imageWidth: number,
  imageHeight: number,
  boxWidth: number,
  boxHeight: number
) {
  if (imageWidth < 1 || imageHeight < 1 || boxWidth < 1 || boxHeight < 1) {
    return false;
  }

  const imageRatio = imageWidth / imageHeight;
  const boxRatio = boxWidth / boxHeight;
  return Math.abs(imageRatio - boxRatio) / boxRatio <= COVER_RATIO_TOLERANCE;
}

/**
 * Bingkai foto berita.
 * Foto kegiatan landscape tetap penuh; unggahan kotak/potret tidak terpotong.
 */
export default function NewsThumb({
  src,
  alt,
  sizes,
  priority,
  className,
  imageClassName,
  tone = 'light',
  fit = 'auto',
  children,
}: NewsThumbProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [useCover, setUseCover] = useState(fit === 'cover');

  const syncFit = useCallback(
    (image: HTMLImageElement | null) => {
      if (fit === 'cover') {
        setUseCover(true);
        return;
      }
      if (fit === 'contain') {
        setUseCover(false);
        return;
      }

      const frame = frameRef.current;
      if (!frame || !image) return;

      const box = frame.getBoundingClientRect();
      setUseCover(
        ratiosAreClose(
          image.naturalWidth,
          image.naturalHeight,
          box.width,
          box.height
        )
      );
    },
    [fit]
  );

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || fit !== 'auto') return;

    const image = frame.querySelector('img');
    if (image instanceof HTMLImageElement && image.complete) {
      syncFit(image);
    }

    const observer = new ResizeObserver(() => {
      const current = frame.querySelector('img');
      if (current instanceof HTMLImageElement) syncFit(current);
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [fit, src, syncFit]);

  return (
    <div
      ref={frameRef}
      className={cn(
        'relative overflow-hidden',
        useCover && tone === 'dark' ? 'bg-navy-light' : 'bg-white',
        className
      )}
    >
      <SafeMediaImage
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        onLoad={(event) => syncFit(event.currentTarget)}
        className={cn(
          'object-center',
          useCover ? 'object-cover' : 'object-contain',
          imageClassName
        )}
      />
      {children}
    </div>
  );
}
