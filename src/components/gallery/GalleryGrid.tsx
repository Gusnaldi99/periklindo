'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import {
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  FolderOpen,
  Link2,
  MapPin,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GalleryAlbum, GalleryPhoto } from '@/types';
import GalleryLightboxModal from './GalleryLightboxModal';
import JustifiedPhotoGrid from './JustifiedPhotoGrid';

const BATCH_SIZE = 24;
const ALL_SUBGROUP = 'all';

interface GalleryGridProps {
  albums: GalleryAlbum[];
}

function resolveAlbumFromParam(albums: GalleryAlbum[], albumParam: string | null): GalleryAlbum | undefined {
  if (!albumParam) return albums[0];
  const normalized = albumParam.trim().toLowerCase();
  return (
    albums.find(
      (album) =>
        album.slug.toLowerCase() === normalized ||
        album.id.toLowerCase() === normalized
    ) ?? albums[0]
  );
}

function resolveSubGroupIdFromParam(
  album: GalleryAlbum | undefined,
  dayParam: string | null
): string {
  if (!album?.subGroups?.length || !dayParam) return ALL_SUBGROUP;
  const normalized = dayParam.trim().toLowerCase();
  if (normalized === ALL_SUBGROUP) return ALL_SUBGROUP;
  const matched = album.subGroups.find(
    (group) =>
      group.id.toLowerCase() === normalized ||
      group.label.toLowerCase() === normalized
  );
  return matched ? matched.id : ALL_SUBGROUP;
}

export default function GalleryGrid({ albums }: GalleryGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const urlAlbumParam = searchParams.get('album');
  const urlDayParam = searchParams.get('day');
  const urlKey = `${urlAlbumParam ?? ''}|${urlDayParam ?? ''}`;

  const resolvedAlbum = useMemo(
    () => resolveAlbumFromParam(albums, urlAlbumParam),
    [albums, urlAlbumParam]
  );
  const resolvedSubGroupId = useMemo(
    () => resolveSubGroupIdFromParam(resolvedAlbum, urlDayParam),
    [resolvedAlbum, urlDayParam]
  );

  const [syncedUrlKey, setSyncedUrlKey] = useState<string>(urlKey);
  const [activeAlbumSlug, setActiveAlbumSlug] = useState<string>(
    resolvedAlbum?.slug ?? ''
  );
  const [activeSubGroupId, setActiveSubGroupId] = useState<string>(resolvedSubGroupId);
  const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (syncedUrlKey !== urlKey) {
    setSyncedUrlKey(urlKey);
    const nextSlug = resolvedAlbum?.slug ?? '';
    if (nextSlug !== activeAlbumSlug || resolvedSubGroupId !== activeSubGroupId) {
      setActiveAlbumSlug(nextSlug);
      setActiveSubGroupId(resolvedSubGroupId);
      setVisibleCount(BATCH_SIZE);
      setActivePhotoIndex(null);
      setCopiedLink(false);
    }
  }

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const activeAlbum = useMemo(
    () =>
      albums.find((album) => album.slug === activeAlbumSlug) ??
      albums[0],
    [albums, activeAlbumSlug]
  );

  const activeSubGroupLabel = useMemo(() => {
    if (!activeAlbum?.subGroups || activeSubGroupId === ALL_SUBGROUP) {
      return ALL_SUBGROUP;
    }
    return (
      activeAlbum.subGroups.find((group) => group.id === activeSubGroupId)?.label ??
      ALL_SUBGROUP
    );
  }, [activeAlbum, activeSubGroupId]);

  const activePhotos: GalleryPhoto[] = useMemo(() => {
    if (!activeAlbum) return [];
    if (!activeAlbum.subGroups || activeSubGroupLabel === ALL_SUBGROUP) {
      return activeAlbum.photos;
    }
    return activeAlbum.photos.filter(
      (photo) => photo.subGroup === activeSubGroupLabel
    );
  }, [activeAlbum, activeSubGroupLabel]);

  const visiblePhotos = useMemo(
    () => activePhotos.slice(0, visibleCount),
    [activePhotos, visibleCount]
  );

  const remainingCount = Math.max(0, activePhotos.length - visiblePhotos.length);
  const nextBatchCount = Math.min(BATCH_SIZE, remainingCount);

  const buildAlbumHref = (albumSlug: string, subGroupId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('album', albumSlug);
    if (subGroupId && subGroupId !== ALL_SUBGROUP) {
      params.set('day', subGroupId);
    } else {
      params.delete('day');
    }
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  const resetCopyFeedback = () => {
    setCopiedLink(false);
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = null;
    }
  };

  const handleSelectAlbum = (albumSlug: string) => {
    if (albumSlug === activeAlbum?.slug) return;
    setActiveAlbumSlug(albumSlug);
    setActiveSubGroupId(ALL_SUBGROUP);
    setVisibleCount(BATCH_SIZE);
    setActivePhotoIndex(null);
    resetCopyFeedback();
    router.replace(buildAlbumHref(albumSlug, ALL_SUBGROUP), { scroll: false });
  };

  const handleSelectSubGroup = (subGroupId: string) => {
    if (!activeAlbum || subGroupId === activeSubGroupId) return;
    setActiveSubGroupId(subGroupId);
    setVisibleCount(BATCH_SIZE);
    setActivePhotoIndex(null);
    resetCopyFeedback();
    router.replace(buildAlbumHref(activeAlbum.slug, subGroupId), { scroll: false });
  };

  const handleCopyAlbumLink = async () => {
    if (typeof window === 'undefined' || !activeAlbum) return;
    const shareUrl = `${window.location.origin}${buildAlbumHref(
      activeAlbum.slug,
      activeSubGroupId
    )}`;

    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedLink(true);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopiedLink(false);
      }, 2500);
    }
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, activePhotos.length));
  };

  if (!activeAlbum) {
    return null;
  }

  return (
    <section id="arsip-galeri" className="py-14 md:py-20 lg:py-24 bg-surface-sky">
      <div className="container-main">
        {/* Section Heading */}
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-navy mb-2">
            Pilih Album Kegiatan
          </h2>
          <span className="block h-0.5 w-12 rounded-full bg-gradient-to-r from-electric to-teal mb-3" />
          <p className="text-sm text-slate-600 max-w-2xl">
            Dokumentasi foto resmi dikelompokkan berdasarkan agenda kegiatan. Pilih salah satu
            album di bawah untuk menelusuri seluruh foto secara berurutan.
          </p>
        </div>

        {/* 3 Main Album Cards */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mb-10"
          role="tablist"
          aria-label="Daftar album galeri kegiatan PERIKLINDO"
        >
          {albums.map((album) => {
            const isSelected = album.slug === activeAlbum.slug;
            return (
              <button
                key={album.id}
                id={`album-tab-${album.slug}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="album-photo-panel"
                onClick={() => handleSelectAlbum(album.slug)}
                className={cn(
                  'group text-left rounded-2xl overflow-hidden bg-white/95 border transition-all duration-200 min-h-[44px] flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
                  isSelected
                    ? 'border-electric ring-2 ring-electric/25 shadow-md'
                    : 'border-sky-200/80 shadow-sm shadow-navy/[0.04] hover:border-sky-300 hover:shadow-md'
                )}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <Image
                    src={album.coverImageUrl}
                    alt={`Sampul album ${album.title}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className={cn(
                      'object-cover object-center transition-transform duration-300 ease-out',
                      !shouldReduceMotion && 'group-hover:scale-[1.03]'
                    )}
                    priority
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/15 via-transparent to-transparent" />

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
                        {album.photos.length} Foto
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        •
                      </span>
                      <span>{album.category}</span>
                      {album.dateLabel ? (
                        <>
                          <span className="text-slate-300" aria-hidden="true">
                            •
                          </span>
                          <span>{album.dateLabel}</span>
                        </>
                      ) : null}
                      {album.location ? (
                        <>
                          <span className="text-slate-300" aria-hidden="true">
                            •
                          </span>
                          <span className="truncate">{album.location}</span>
                        </>
                      ) : null}
                    </div>
                  </div>

                  {album.subGroups && album.subGroups.length > 0 ? (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <FolderOpen className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {album.subGroups.length} Hari Pameran
                      </span>
                      <span className="font-semibold text-navy">Day 1–Day 4</span>
                    </div>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Album Panel */}
        <div
          id="album-photo-panel"
          role="tabpanel"
          aria-labelledby={`album-tab-${activeAlbum.slug}`}
          className="bg-white/95 border border-sky-200/80 rounded-2xl p-5 sm:p-6 lg:p-8 shadow-sm shadow-navy/[0.04]"
        >
          {/* Active Album Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider bg-electric/10 text-electric px-2.5 py-1 rounded-md">
                  {activeAlbum.category}
                </span>
                {activeAlbum.dateLabel ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <CalendarDays className="w-3.5 h-3.5 text-electric" aria-hidden="true" />
                    {activeAlbum.dateLabel}
                  </span>
                ) : null}
                {activeAlbum.location ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                    {activeAlbum.location}
                  </span>
                ) : null}
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-navy mb-2">
                {activeAlbum.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {activeAlbum.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-end">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-100 text-navy text-xs sm:text-sm font-bold">
                <Camera className="w-4 h-4 text-electric" aria-hidden="true" />
                <span>
                  Menampilkan {visiblePhotos.length} dari {activePhotos.length} foto
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyAlbumLink}
                className={cn(
                  'inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
                  copiedLink
                    ? 'bg-teal/10 border-teal/40 text-teal'
                    : 'bg-white border-slate-200 text-navy hover:border-electric/50 hover:text-electric'
                )}
                aria-live="polite"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Tautan tersalin</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4 shrink-0 text-electric" aria-hidden="true" />
                    <span>Salin Tautan Album</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sub-Group Tabs (PEVS 2026: Semua Hari, Day 1 - Day 4) */}
          {activeAlbum.subGroups && activeAlbum.subGroups.length > 0 ? (
            <div
              className="flex items-center gap-2 overflow-x-auto py-1 px-1 mb-6 scrollbar-none"
              role="tablist"
              aria-label={`Filter hari untuk ${activeAlbum.title}`}
            >
              <button
                id="subgroup-tab-all"
                type="button"
                role="tab"
                aria-selected={activeSubGroupId === ALL_SUBGROUP}
                aria-controls="album-photo-grid"
                onClick={() => handleSelectSubGroup(ALL_SUBGROUP)}
                className={cn(
                  'whitespace-nowrap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold min-h-[44px] inline-flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
                  activeSubGroupId === ALL_SUBGROUP
                    ? 'bg-navy text-white border border-navy shadow-sm'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:text-navy hover:bg-slate-100'
                )}
              >
                <span>Semua Hari</span>
                <span
                  className={cn(
                    'text-[11px] px-2 py-0.5 rounded-full font-extrabold',
                    activeSubGroupId === ALL_SUBGROUP
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 text-slate-700'
                  )}
                >
                  {activeAlbum.photos.length}
                </span>
              </button>

              {activeAlbum.subGroups.map((group) => {
                const isActive = activeSubGroupId === group.id;
                return (
                  <button
                    key={group.id}
                    id={`subgroup-tab-${group.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="album-photo-grid"
                    onClick={() => handleSelectSubGroup(group.id)}
                    className={cn(
                      'whitespace-nowrap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold min-h-[44px] inline-flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
                      isActive
                        ? 'bg-navy text-white border border-navy shadow-sm'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:text-navy hover:bg-slate-100'
                    )}
                  >
                    <span>{group.label}</span>
                    <span
                      className={cn(
                        'text-[11px] px-2 py-0.5 rounded-full font-extrabold',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/80 text-slate-700'
                      )}
                    >
                      {group.count}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Photo Grid */}
          {visiblePhotos.length > 0 ? (
            <div
              id="album-photo-grid"
              role="region"
              aria-label={
                activeSubGroupLabel !== ALL_SUBGROUP
                  ? `${activeAlbum.title} — ${activeSubGroupLabel}`
                  : activeAlbum.title
              }
            >
              <JustifiedPhotoGrid
                photos={visiblePhotos}
                albumTitle={activeAlbum.title}
                showSubGroupBadge={activeSubGroupLabel === ALL_SUBGROUP}
                onPhotoClick={setActivePhotoIndex}
              />

              {/* Pagination / Load More Footer */}
              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs sm:text-sm font-medium text-slate-600">
                  Menampilkan{' '}
                  <strong className="font-bold text-navy">{visiblePhotos.length}</strong> dari{' '}
                  <strong className="font-bold text-navy">{activePhotos.length}</strong> foto
                  {activeSubGroupLabel !== ALL_SUBGROUP ? ` (${activeSubGroupLabel})` : ''}
                </p>

                {remainingCount > 0 ? (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-navy text-white text-sm font-bold hover:bg-electric transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 w-full sm:w-auto"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Muat {nextBatchCount} Foto Berikutnya</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal bg-teal/10 px-3 py-1.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Seluruh foto telah ditampilkan
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
              <Camera className="mx-auto mb-4 h-10 w-10 text-slate-300" aria-hidden="true" />
              <p className="text-base font-bold text-navy mb-2">Belum ada foto di kelompok ini</p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Pilih album atau sub-kelompok hari lainnya untuk melihat dokumentasi kegiatan.
              </p>
            </div>
          )}
        </div>
      </div>

      <GalleryLightboxModal
        photos={activePhotos}
        activeIndex={activePhotoIndex}
        albumTitle={activeAlbum.title}
        category={activeAlbum.category}
        location={activeAlbum.location}
        dateLabel={activeAlbum.dateLabel}
        onClose={() => setActivePhotoIndex(null)}
        onNavigate={setActivePhotoIndex}
      />
    </section>
  );
}
