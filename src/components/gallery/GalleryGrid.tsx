'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Link2,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
  GalleryAlbumSummary,
  GalleryCategory,
  GalleryPhoto,
} from '@/types';
import AlbumCard from './AlbumCard';
import GalleryLightboxModal from './GalleryLightboxModal';
import JustifiedPhotoGrid from './JustifiedPhotoGrid';
import PhotoGridSkeleton from './PhotoGridSkeleton';

const ALBUM_BATCH_SIZE = 9;
const PHOTO_BATCH_SIZE = 24;
const ALL_SUBGROUP = 'all';
const ALL_YEARS = 'all';
const ALL_CATEGORIES = 'all';

const CATEGORY_ORDER: readonly GalleryCategory[] = [
  'PEVS (Pameran)',
  'PEVC (Konferensi)',
  'Audiensi Pemerintah',
  'Rapat Organisasi',
  'Kunjungan Industri',
  'Kerja Sama Nasional/Internasional',
  'Kegiatan Lainnya',
];

interface GalleryGridProps {
  albums: GalleryAlbumSummary[];
  initialPhotosBySlug: Record<string, GalleryPhoto[]>;
}

function resolveAlbumFromParam(
  albums: GalleryAlbumSummary[],
  albumParam: string | null
): GalleryAlbumSummary | undefined {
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
  album: GalleryAlbumSummary | undefined,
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

export default function GalleryGrid({
  albums,
  initialPhotosBySlug,
}: GalleryGridProps) {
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

  // Filter & album list pagination state
  const [selectedYear, setSelectedYear] = useState<number | typeof ALL_YEARS>(
    ALL_YEARS
  );
  const [selectedCategory, setSelectedCategory] = useState<
    GalleryCategory | typeof ALL_CATEGORIES
  >(ALL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleAlbumCount, setVisibleAlbumCount] =
    useState<number>(ALBUM_BATCH_SIZE);

  // Active album & photo viewer state
  const [syncedUrlKey, setSyncedUrlKey] = useState<string>(urlKey);
  const [activeAlbumSlug, setActiveAlbumSlug] = useState<string>(
    resolvedAlbum?.slug ?? ''
  );
  const [activeSubGroupId, setActiveSubGroupId] =
    useState<string>(resolvedSubGroupId);
  const [visiblePhotoCount, setVisiblePhotoCount] =
    useState<number>(PHOTO_BATCH_SIZE);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Client cache for R2 + local album photos
  const [photosBySlug, setPhotosBySlug] = useState<
    Record<string, GalleryPhoto[]>
  >(() => ({ ...initialPhotosBySlug }));
  const [errorBySlug, setErrorBySlug] = useState<Record<string, string>>({});
  const [retryNonce, setRetryNonce] = useState<number>(0);

  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  if (syncedUrlKey !== urlKey) {
    setSyncedUrlKey(urlKey);
    const nextSlug = resolvedAlbum?.slug ?? '';
    if (nextSlug !== activeAlbumSlug || resolvedSubGroupId !== activeSubGroupId) {
      setActiveAlbumSlug(nextSlug);
      setActiveSubGroupId(resolvedSubGroupId);
      setVisiblePhotoCount(PHOTO_BATCH_SIZE);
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

  const yearOptions = useMemo(() => {
    const counts = new Map<number, number>();
    for (const album of albums) {
      counts.set(album.year, (counts.get(album.year) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort(([yearA], [yearB]) => yearB - yearA)
      .map(([year, count]) => ({ year, count }));
  }, [albums]);

  const albumsMatchingYear = useMemo(() => {
    if (selectedYear === ALL_YEARS) return albums;
    return albums.filter((album) => album.year === selectedYear);
  }, [albums, selectedYear]);

  const categoryOptions = useMemo(() => {
    const globalCounts = new Map<GalleryCategory, number>();
    for (const album of albums) {
      globalCounts.set(album.category, (globalCounts.get(album.category) ?? 0) + 1);
    }

    const yearCounts = new Map<GalleryCategory, number>();
    for (const album of albumsMatchingYear) {
      yearCounts.set(album.category, (yearCounts.get(album.category) ?? 0) + 1);
    }

    return CATEGORY_ORDER.filter((category) => (globalCounts.get(category) ?? 0) > 0).map(
      (category) => ({
        category,
        count: yearCounts.get(category) ?? 0,
      })
    );
  }, [albums, albumsMatchingYear]);

  const filteredAlbums = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return albumsMatchingYear.filter((album) => {
      if (selectedCategory !== ALL_CATEGORIES && album.category !== selectedCategory) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        album.title,
        album.slug.replace(/-/g, ' '),
        album.description,
        album.category,
        album.location ?? '',
        album.dateLabel ?? '',
        String(album.year),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [albumsMatchingYear, selectedCategory, searchQuery]);

  const visibleAlbums = useMemo(
    () => filteredAlbums.slice(0, visibleAlbumCount),
    [filteredAlbums, visibleAlbumCount]
  );
  const remainingAlbumCount = Math.max(
    0,
    filteredAlbums.length - visibleAlbums.length
  );

  const hasActiveFilter =
    selectedYear !== ALL_YEARS ||
    selectedCategory !== ALL_CATEGORIES ||
    searchQuery.trim().length > 0;

  const activeAlbum = useMemo(
    () => albums.find((album) => album.slug === activeAlbumSlug) ?? albums[0],
    [albums, activeAlbumSlug]
  );

  const activeSlug = activeAlbum?.slug ?? '';
  const hasLoadedPhotos = Boolean(
    activeSlug && Object.prototype.hasOwnProperty.call(photosBySlug, activeSlug)
  );
  const activeAlbumError = activeSlug ? errorBySlug[activeSlug] ?? null : null;
  const isLoadingPhotos = Boolean(activeSlug && !hasLoadedPhotos && !activeAlbumError);

  useEffect(() => {
    if (!activeSlug || Object.prototype.hasOwnProperty.call(photosBySlug, activeSlug)) {
      return;
    }

    const controller = new AbortController();

    fetch(`/data/gallery/${encodeURIComponent(activeSlug)}.json`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json() as Promise<GalleryPhoto[]>;
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Format data galeri tidak valid');
        }
        setPhotosBySlug((prev) => ({ ...prev, [activeSlug]: data }));
        setErrorBySlug((prev) => {
          if (!prev[activeSlug]) return prev;
          const next = { ...prev };
          delete next[activeSlug];
          return next;
        });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setErrorBySlug((prev) => ({
          ...prev,
          [activeSlug]:
            'Gagal memuat daftar foto untuk album ini. Periksa koneksi internet Anda lalu coba lagi.',
        }));
      });

    return () => {
      controller.abort();
    };
  }, [activeSlug, photosBySlug, retryNonce]);

  const activeAlbumPhotos = useMemo(
    () => (activeSlug ? photosBySlug[activeSlug] ?? [] : []),
    [activeSlug, photosBySlug]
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
    if (!activeAlbum || !hasLoadedPhotos) return [];
    if (!activeAlbum.subGroups || activeSubGroupLabel === ALL_SUBGROUP) {
      return activeAlbumPhotos;
    }
    return activeAlbumPhotos.filter(
      (photo) => photo.subGroup === activeSubGroupLabel
    );
  }, [activeAlbum, hasLoadedPhotos, activeAlbumPhotos, activeSubGroupLabel]);

  const visiblePhotos = useMemo(
    () => activePhotos.slice(0, visiblePhotoCount),
    [activePhotos, visiblePhotoCount]
  );

  const remainingPhotoCount = Math.max(0, activePhotos.length - visiblePhotos.length);
  const nextPhotoBatchCount = Math.min(PHOTO_BATCH_SIZE, remainingPhotoCount);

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

  const scrollToPhotoPanel = () => {
    panelRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleSelectYear = (year: number | typeof ALL_YEARS) => {
    setSelectedYear(year);
    setVisibleAlbumCount(ALBUM_BATCH_SIZE);
  };

  const handleSelectCategory = (
    category: GalleryCategory | typeof ALL_CATEGORIES
  ) => {
    setSelectedCategory(category);
    setVisibleAlbumCount(ALBUM_BATCH_SIZE);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleAlbumCount(ALBUM_BATCH_SIZE);
  };

  const handleResetFilters = () => {
    setSelectedYear(ALL_YEARS);
    setSelectedCategory(ALL_CATEGORIES);
    setSearchQuery('');
    setVisibleAlbumCount(ALBUM_BATCH_SIZE);
  };

  const handleSelectAlbum = (albumSlug: string) => {
    if (albumSlug === activeAlbum?.slug) {
      scrollToPhotoPanel();
      return;
    }
    setActiveAlbumSlug(albumSlug);
    setActiveSubGroupId(ALL_SUBGROUP);
    setVisiblePhotoCount(PHOTO_BATCH_SIZE);
    setActivePhotoIndex(null);
    resetCopyFeedback();
    router.replace(buildAlbumHref(albumSlug, ALL_SUBGROUP), { scroll: false });
    scrollToPhotoPanel();
  };

  const handleSelectSubGroup = (subGroupId: string) => {
    if (!activeAlbum || subGroupId === activeSubGroupId) return;
    setActiveSubGroupId(subGroupId);
    setVisiblePhotoCount(PHOTO_BATCH_SIZE);
    setActivePhotoIndex(null);
    resetCopyFeedback();
    router.replace(buildAlbumHref(activeAlbum.slug, subGroupId), {
      scroll: false,
    });
  };

  const handleRetryFetch = () => {
    if (!activeSlug) return;
    setErrorBySlug((prev) => {
      const next = { ...prev };
      delete next[activeSlug];
      return next;
    });
    setRetryNonce((prev) => prev + 1);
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

  const handleLoadMoreAlbums = () => {
    setVisibleAlbumCount((prev) =>
      Math.min(prev + ALBUM_BATCH_SIZE, filteredAlbums.length)
    );
  };

  const handleLoadMorePhotos = () => {
    setVisiblePhotoCount((prev) =>
      Math.min(prev + PHOTO_BATCH_SIZE, activePhotos.length)
    );
  };

  if (!activeAlbum) {
    return null;
  }

  return (
    <section id="arsip-galeri" className="py-14 md:py-20 lg:py-24 bg-surface-sky">
      <div className="container-main">
        {/* Section Heading */}
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-navy mb-2">
            Jelajahi Arsip Album Kegiatan
          </h2>
          <span className="block h-0.5 w-12 rounded-full bg-gradient-to-r from-electric to-teal mb-3" />
          <p className="text-sm text-slate-600 max-w-2xl">
            Filter dokumentasi berdasarkan tahun, kategori agenda, atau kata kunci. Pilih
            album di bawah untuk membuka rangkaian fotonya.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white/95 border border-sky-200/80 rounded-2xl p-4 sm:p-5 shadow-sm shadow-navy/[0.04] mb-6 space-y-4">
          {/* Top Row: Year Pills + Search Input */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div
              className="flex items-center gap-2 overflow-x-auto py-0.5 scrollbar-none"
              role="group"
              aria-label="Filter album berdasarkan tahun"
            >
              <button
                type="button"
                onClick={() => handleSelectYear(ALL_YEARS)}
                aria-pressed={selectedYear === ALL_YEARS}
                className={cn(
                  'whitespace-nowrap px-3.5 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
                  selectedYear === ALL_YEARS
                    ? 'bg-navy text-white shadow-sm'
                    : 'bg-surface-ice text-slate-700 border border-sky-200/80 hover:border-electric/50 hover:text-navy'
                )}
              >
                <span>Semua Tahun</span>
                <span
                  className={cn(
                    'text-[11px] px-1.5 py-0.5 rounded-full font-extrabold',
                    selectedYear === ALL_YEARS
                      ? 'bg-white/20 text-white'
                      : 'bg-sky-200/70 text-navy'
                  )}
                >
                  {albums.length}
                </span>
              </button>

              {yearOptions.map(({ year, count }) => {
                const isActive = selectedYear === year;
                return (
                  <button
                    key={year}
                    type="button"
                    onClick={() => handleSelectYear(year)}
                    aria-pressed={isActive}
                    className={cn(
                      'whitespace-nowrap px-3.5 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
                      isActive
                        ? 'bg-navy text-white shadow-sm'
                        : 'bg-surface-ice text-slate-700 border border-sky-200/80 hover:border-electric/50 hover:text-navy'
                    )}
                  >
                    <span>{year}</span>
                    <span
                      className={cn(
                        'text-[11px] px-1.5 py-0.5 rounded-full font-extrabold',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-sky-200/70 text-navy'
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="gallery-search"
                name="q"
                type="text"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Cari judul, lokasi, atau kegiatan..."
                aria-label="Cari album kegiatan"
                className="w-full min-h-[44px] pl-10 pr-11 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-navy placeholder:text-slate-400 focus:bg-white focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/20 transition-colors"
              />
              {searchQuery.length > 0 ? (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-navy transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Second Row: Category Pills */}
          <div
            className="flex items-center gap-2 overflow-x-auto py-0.5 scrollbar-none pt-3 border-t border-slate-100"
            role="group"
            aria-label="Filter album berdasarkan kategori"
          >
            <button
              type="button"
              onClick={() => handleSelectCategory(ALL_CATEGORIES)}
              aria-pressed={selectedCategory === ALL_CATEGORIES}
              className={cn(
                'whitespace-nowrap px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
                selectedCategory === ALL_CATEGORIES
                  ? 'bg-electric text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-electric/40 hover:text-navy'
              )}
            >
              <span>Semua Kategori</span>
              <span
                className={cn(
                  'text-[11px] px-1.5 py-0.5 rounded-full font-extrabold',
                  selectedCategory === ALL_CATEGORIES
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 text-slate-700'
                )}
              >
                {albumsMatchingYear.length}
              </span>
            </button>

            {categoryOptions.map(({ category, count }) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  aria-pressed={isActive}
                  className={cn(
                    'whitespace-nowrap px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
                    isActive
                      ? 'bg-electric text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-electric/40 hover:text-navy'
                  )}
                >
                  <span>{category}</span>
                  <span
                    className={cn(
                      'text-[11px] px-1.5 py-0.5 rounded-full font-extrabold',
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 text-slate-700'
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Status & Reset Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs sm:text-sm">
            <p className="text-slate-600 font-medium" aria-live="polite">
              Menampilkan{' '}
              <strong className="font-bold text-navy">{filteredAlbums.length}</strong>{' '}
              dari <strong className="font-bold text-navy">{albums.length}</strong> album
            </p>

            {hasActiveFilter || filteredAlbums.length === 0 ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-bold text-electric hover:bg-electric/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Filter</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Album Cards Grid */}
        {visibleAlbums.length > 0 ? (
          <div className="mb-10">
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6"
              role="tablist"
              aria-label="Daftar album galeri kegiatan PERIKLINDO"
            >
              {visibleAlbums.map((album, index) => (
                <AlbumCard
                  key={album.id}
                  album={album}
                  isSelected={album.slug === activeAlbum.slug}
                  priority={index < 3}
                  shouldReduceMotion={shouldReduceMotion}
                  onSelect={handleSelectAlbum}
                />
              ))}
            </div>

            {remainingAlbumCount > 0 ? (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleLoadMoreAlbums}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-white/95 border border-sky-200/80 text-navy text-sm font-bold hover:border-electric hover:text-electric transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 w-full sm:w-auto"
                >
                  <Plus className="w-4 h-4 text-electric" aria-hidden="true" />
                  <span>
                    Tampilkan Album Lainnya (sisa {remainingAlbumCount})
                  </span>
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-sky-300 bg-white/95 px-6 py-12 text-center mb-10 shadow-sm">
            <Search
              className="mx-auto mb-3 h-9 w-9 text-slate-300"
              aria-hidden="true"
            />
            <p className="text-base font-bold text-navy mb-1.5">
              Tidak ada album yang cocok dengan filter ini
            </p>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">
              Coba ubah pilihan tahun, kategori, atau kata kunci pencarian untuk menemukan
              dokumentasi kegiatan lainnya.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-navy text-white text-sm font-bold hover:bg-electric transition-colors shadow-sm"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          </div>
        )}

        {/* Active Album Panel */}
        <div
          ref={panelRef}
          id="album-photo-panel"
          role="tabpanel"
          aria-labelledby={`album-tab-${activeAlbum.slug}`}
          className="scroll-mt-24 bg-white/95 border border-sky-200/80 rounded-2xl p-5 sm:p-6 lg:p-8 shadow-sm shadow-navy/[0.04]"
        >
          {/* Active Album Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider bg-electric/10 text-electric px-2.5 py-1 rounded-md">
                  {activeAlbum.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <CalendarDays
                    className="w-3.5 h-3.5 text-electric"
                    aria-hidden="true"
                  />
                  {activeAlbum.dateLabel ?? activeAlbum.year}
                </span>
                {activeAlbum.location ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <MapPin
                      className="w-3.5 h-3.5 text-teal"
                      aria-hidden="true"
                    />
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
                <Camera
                  className="w-4 h-4 text-electric"
                  aria-hidden="true"
                />
                {isLoadingPhotos ? (
                  <span>
                    Memuat {activeAlbum.photoCount.toLocaleString('id-ID')} foto...
                  </span>
                ) : (
                  <span>
                    Menampilkan {visiblePhotos.length.toLocaleString('id-ID')} dari{' '}
                    {activePhotos.length.toLocaleString('id-ID')} foto
                  </span>
                )}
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
                    <Link2
                      className="w-4 h-4 shrink-0 text-electric"
                      aria-hidden="true"
                    />
                    <span>Salin Tautan Album</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sub-Group Tabs */}
          {activeAlbum.subGroups && activeAlbum.subGroups.length > 0 ? (
            <div
              className="flex items-center gap-2 overflow-x-auto py-1 px-1 mb-6 scrollbar-none"
              role="tablist"
              aria-label={`Filter rangkaian untuk ${activeAlbum.title}`}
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
                <span>Semua Rangkaian</span>
                <span
                  className={cn(
                    'text-[11px] px-2 py-0.5 rounded-full font-extrabold',
                    activeSubGroupId === ALL_SUBGROUP
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 text-slate-700'
                  )}
                >
                  {(hasLoadedPhotos
                    ? activeAlbumPhotos.length
                    : activeAlbum.photoCount
                  ).toLocaleString('id-ID')}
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
                      {group.count.toLocaleString('id-ID')}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Photo Grid / Loading Skeleton / Error / Empty State */}
          {isLoadingPhotos ? (
            <div id="album-photo-grid">
              <PhotoGridSkeleton />
            </div>
          ) : activeAlbumError ? (
            <div
              id="album-photo-grid"
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
            >
              <AlertCircle
                className="mx-auto mb-3 h-10 w-10 text-red-500"
                aria-hidden="true"
              />
              <p className="text-base font-bold text-navy mb-2">
                Gagal memuat dokumentasi album
              </p>
              <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">
                {activeAlbumError}
              </p>
              <button
                type="button"
                onClick={handleRetryFetch}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-navy text-white text-sm font-bold hover:bg-electric transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Coba Lagi</span>
              </button>
            </div>
          ) : visiblePhotos.length > 0 ? (
            <div
              id="album-photo-grid"
              role="region"
              aria-label={
                activeSubGroupLabel !== ALL_SUBGROUP
                  ? `${activeAlbum.title} • ${activeSubGroupLabel}`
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
                  <strong className="font-bold text-navy">
                    {visiblePhotos.length.toLocaleString('id-ID')}
                  </strong>{' '}
                  dari{' '}
                  <strong className="font-bold text-navy">
                    {activePhotos.length.toLocaleString('id-ID')}
                  </strong>{' '}
                  foto
                  {activeSubGroupLabel !== ALL_SUBGROUP
                    ? ` (${activeSubGroupLabel})`
                    : ''}
                </p>

                {remainingPhotoCount > 0 ? (
                  <button
                    type="button"
                    onClick={handleLoadMorePhotos}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-navy text-white text-sm font-bold hover:bg-electric transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 w-full sm:w-auto"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Muat {nextPhotoBatchCount} Foto Berikutnya</span>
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
              <Camera
                className="mx-auto mb-4 h-10 w-10 text-slate-300"
                aria-hidden="true"
              />
              <p className="text-base font-bold text-navy mb-2">
                Belum ada foto di kelompok ini
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Pilih album atau sub-kelompok rangkaian lainnya untuk melihat
                dokumentasi kegiatan.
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
        dateLabel={activeAlbum.dateLabel ?? String(activeAlbum.year)}
        onClose={() => setActivePhotoIndex(null)}
        onNavigate={setActivePhotoIndex}
      />
    </section>
  );
}
