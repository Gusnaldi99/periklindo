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
const DARK_VARIANT_LOGO_RE =
  /^\/assets\/member\/(logo_(?:dfsk|crrc|polygon|Gotion|Wedison|fast|beneebike|ptbene|htm)\.webp)$/i;
const BOOST_COLOR_LOGO_RE = /\/logo_(?:abc|Greenway)\.webp$/i;

/**
 * Member logo plate — dark navy card with pure cyan-blue neon frame glow
 * and razor-sharp full-color brand logos (no blurry drop-shadow on images).
 */
export default function MemberLogoCard({
  member,
  compact = false,
}: MemberLogoCardProps) {
  const resolvedSrc = resolvePublicMediaUrl(member.logoUrl);
  const darkVariantMatch = resolvedSrc.match(DARK_VARIANT_LOGO_RE);
  const logoSrc = darkVariantMatch
    ? `/assets/member/dark/${darkVariantMatch[1]}`
    : resolvedSrc;

  const isMonochromeDark =
    member.id === 'mb-maka' ||
    member.id === 'mb-neta' ||
    MONOCHROME_DARK_LOGO_RE.test(member.logoUrl);
  const isBoostColor = BOOST_COLOR_LOGO_RE.test(member.logoUrl);

  const className = cn(
    'group relative block overflow-hidden rounded-xl',
    'aspect-video flex items-center justify-center shrink-0',
    'bg-gradient-to-b from-[#0c2247]/95 to-[#071733]',
    'border border-sky-400/40',
    'shadow-[0_0_14px_rgba(14,165,233,0.22),inset_0_0_18px_rgba(14,165,233,0.08)]',
    'transition-all duration-300 ease-out',
    'hover:-translate-y-0.5 hover:border-cyan-300/85 hover:from-[#102d5c] hover:to-[#091f42]',
    'hover:shadow-[0_0_22px_rgba(34,211,238,0.45),0_0_40px_rgba(8,123,235,0.24),inset_0_0_22px_rgba(56,189,248,0.16)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06152F]',
    compact
      ? 'px-5 py-4 w-[176px] sm:w-[205px] md:w-[232px]'
      : 'px-6 py-5 sm:px-8 sm:py-6'
  );

  const logoImageClass = cn(
    'object-contain transition-transform duration-300 group-hover:scale-105',
    isMonochromeDark
      ? 'brightness-0 invert'
      : isBoostColor
        ? 'brightness-125 saturate-125'
        : ''
  );

  const inner = (
    <>
      <div
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/55 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,165,233,0.14),transparent_68%)] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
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
