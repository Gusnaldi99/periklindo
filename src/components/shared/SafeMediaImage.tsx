import type { SyntheticEvent } from 'react';
import Image from 'next/image';
import {
  canOptimizeWithNextImage,
  isProxiedMediaPath,
  resolvePublicMediaUrl,
} from '@/lib/media-url';
import { cn } from '@/lib/utils';

type SafeMediaImageProps = {
  src: string | undefined | null;
  alt: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
  onLoad?: (event: SyntheticEvent<HTMLImageElement>) => void;
  /** Kelas wrapper bila src kosong / tidak bisa ditampilkan. */
  fallbackClassName?: string;
};

/**
 * `next/image` untuk path lokal + host R2; host asing (mis. gstatic) pakai <img>
 * agar runtime tidak melempar "hostname is not configured".
 */
export default function SafeMediaImage({
  src,
  alt,
  fill = false,
  sizes,
  priority,
  className,
  onLoad,
  fallbackClassName,
}: SafeMediaImageProps) {
  const value = resolvePublicMediaUrl(src?.trim() ?? '');

  if (!value) {
    return (
      <span
        className={cn(
          'block bg-slate-200',
          fill && 'absolute inset-0',
          fallbackClassName
        )}
        aria-hidden={alt ? undefined : true}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
      />
    );
  }

  if (canOptimizeWithNextImage(value)) {
    return (
      <Image
        src={value}
        alt={alt}
        fill={fill}
        sizes={sizes}
        preload={priority}
        loading={priority ? 'eager' : undefined}
        fetchPriority={priority ? 'high' : undefined}
        unoptimized={isProxiedMediaPath(value)}
        className={className}
        onLoad={onLoad}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- host di luar remotePatterns
    <img
      src={value}
      alt={alt}
      className={cn(
        fill && 'absolute inset-0 h-full w-full',
        className
      )}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={onLoad}
    />
  );
}
