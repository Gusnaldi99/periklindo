'use client';

import Image from 'next/image';
import {
  canOptimizeWithNextImage,
  isProxiedMediaPath,
  resolvePublicMediaUrl,
} from '@/lib/media-url';
import { cn } from '@/lib/utils';
import type { MemberBrand } from '@/types';

interface MemberLogoCardProps {
  member: MemberBrand;
  compact?: boolean;
}

const MONOCHROME_DARK_LOGO_RE = /\/logo_(?:MAKA|neta)\.webp$/i;

/**
 * Member logo plate — full-color brand identity, never grayscale.
 * Compact mode is used inside the infinite marquee track.
 */
export default function MemberLogoCard({
  member,
  compact = false,
}: MemberLogoCardProps) {
  const logoSrc = resolvePublicMediaUrl(member.logoUrl);
  const isMonochromeDark =
    member.id === 'mb-maka' ||
    member.id === 'mb-neta' ||
    MONOCHROME_DARK_LOGO_RE.test(member.logoUrl);

  const className = cn(
    'group relative block overflow-hidden rounded-xl',
    'aspect-video flex items-center justify-center shrink-0',
    'bg-gradient-to-b from-[#0c2247]/90 to-[#071733]/95 backdrop-blur-md',
    'border border-sky-400/25 shadow-md shadow-black/40',
    'transition-all duration-300 ease-out',
    'hover:scale-105 hover:border-sky-400/60 hover:shadow-lg hover:shadow-sky-500/20 hover:from-[#102d5c] hover:to-[#091f42]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60',
    compact
      ? 'p-3 w-[176px] sm:w-[205px] md:w-[232px]'
      : 'p-3.5 sm:p-4'
  );

  const logoImageClass = cn(
    'object-contain transition-transform duration-300 group-hover:scale-105',
    isMonochromeDark
      ? 'brightness-0 invert opacity-95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]'
      : 'drop-shadow-[0_0_10px_rgba(255,255,255,0.22)]'
  );

  const inner = (
    <>
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.07) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(191,219,254,0.28),transparent_72%)]"
        aria-hidden="true"
      />
      <div className="relative z-10 w-full h-full">
        {canOptimizeWithNextImage(logoSrc) ? (
          <Image
            src={logoSrc}
            alt={`Logo ${member.name}`}
            fill
            unoptimized={isProxiedMediaPath(logoSrc)}
            sizes={
              compact
                ? '(max-width: 640px) 176px, (max-width: 768px) 205px, 232px'
                : '(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 22vw'
            }
            className={logoImageClass}
            draggable={false}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- fallback host eksternal agar beranda tidak crash
          <img
            src={logoSrc}
            alt={`Logo ${member.name}`}
            className={cn('h-full w-full', logoImageClass)}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        )}
      </div>
    </>
  );

  if (member.websiteUrl) {
    return (
      <a
        href={member.websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={member.name}
        aria-label={`Profil anggota ${member.name}`}
        className={className}
      >
        {inner}
      </a>
    );
  }

  return (
    <div
      title={member.name}
      aria-label={`Profil anggota ${member.name}`}
      className={className}
    >
      {inner}
    </div>
  );
}
