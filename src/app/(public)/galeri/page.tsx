import type { Metadata } from 'next';
import { Suspense } from 'react';
import GalleryHero from '@/components/gallery/GalleryHero';
import GalleryGrid from '@/components/gallery/GalleryGrid';
import {
  galleryAlbumSummaries,
  localGalleryPhotosBySlug,
} from '@/data/gallery-albums';

const totalAlbums = galleryAlbumSummaries.length;
const totalPhotos = galleryAlbumSummaries.reduce(
  (sum, album) => sum + album.photoCount,
  0
);
const years = galleryAlbumSummaries.map((album) => album.year);
const yearRange =
  years.length > 0 ? `${Math.min(...years)}–${Math.max(...years)}` : '2021–2026';

export const metadata: Metadata = {
  title: 'Galeri Kegiatan',
  description: `Arsip dokumentasi visual resmi PERIKLINDO (${yearRange}): ${totalAlbums} album kegiatan dan ${totalPhotos.toLocaleString('id-ID')} foto meliputi PEVS, PEVC, audiensi pemerintah, rapat organisasi, kunjungan industri, dan kerja sama internasional.`,
  keywords: [
    'Galeri PERIKLINDO',
    'Arsip Foto PERIKLINDO 2021-2026',
    'PEVS 2026',
    'PEVS 2025',
    'PEVS 2024',
    'PEVC Konferensi Kendaraan Listrik',
    'Pelantikan Pengurus PERIKLINDO 2026-2031',
    'Audiensi Menteri Perindustrian',
    'Dokumentasi kendaraan listrik',
  ],
  openGraph: {
    title: `Galeri Kegiatan (${yearRange}) | PERIKLINDO`,
    description: `Jelajahi ${totalAlbums} album kegiatan resmi dan ${totalPhotos.toLocaleString('id-ID')} dokumentasi foto PERIKLINDO periode ${yearRange}, mulai dari PEVS, PEVC, audiensi pemerintah, hingga kerja sama industri EV.`,
    type: 'website',
    locale: 'id_ID',
    url: '/galeri',
    images: [
      {
        url: '/assets/gallery/pevs-2026/day-1/001.webp',
        width: 2048,
        height: 1365,
        alt: 'Dokumentasi Galeri Kegiatan PERIKLINDO 2021–2026',
      },
    ],
  },
};

function GalleryGridFallback() {
  return (
    <section id="arsip-galeri" className="py-14 md:py-20 lg:py-24 bg-surface-sky">
      <div className="container-main animate-pulse">
        <div className="mb-8">
          <div className="h-8 w-64 bg-sky-200/80 rounded mb-3" />
          <div className="h-4 w-96 max-w-full bg-sky-200/70 rounded" />
        </div>
        <div className="h-36 bg-white/95 border border-sky-200/80 rounded-2xl mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 mb-10">
          <div className="h-72 bg-white/95 border border-sky-200/80 rounded-2xl" />
          <div className="h-72 bg-white/95 border border-sky-200/80 rounded-2xl" />
          <div className="h-72 bg-white/95 border border-sky-200/80 rounded-2xl" />
        </div>
        <div className="h-96 bg-white/95 border border-sky-200/80 rounded-2xl" />
      </div>
    </section>
  );
}

export default function GaleriPage() {
  return (
    <>
      <GalleryHero albums={galleryAlbumSummaries} />
      <Suspense fallback={<GalleryGridFallback />}>
        <GalleryGrid
          albums={galleryAlbumSummaries}
          initialPhotosBySlug={localGalleryPhotosBySlug}
        />
      </Suspense>
    </>
  );
}
