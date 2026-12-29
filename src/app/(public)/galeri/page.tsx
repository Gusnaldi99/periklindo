import type { Metadata } from 'next';
import { Suspense } from 'react';
import GalleryHero from '@/components/gallery/GalleryHero';
import GalleryGrid from '@/components/gallery/GalleryGrid';
import { galleryAlbums } from '@/data/gallery-albums';

export const metadata: Metadata = {
  title: 'Galeri Kegiatan',
  description:
    'Arsip dokumentasi resmi PERIKLINDO: Audiensi Menteri Perindustrian Bersama 3 Asosiasi, Pelantikan Pengurus 2026–2031, dan PEVS 2026 (Day 1–Day 4) di JIExpo Kemayoran.',
  keywords: [
    'Galeri PERIKLINDO',
    'PEVS 2026',
    'Pelantikan Pengurus PERIKLINDO 2026-2031',
    'Audiensi Menteri Perindustrian',
    'Dokumentasi kendaraan listrik',
  ],
  openGraph: {
    title: 'Galeri Kegiatan | PERIKLINDO',
    description:
      'Arsip dokumentasi foto resmi PERIKLINDO yang mencakup Audiensi Menteri Perindustrian Bersama 3 Asosiasi, Pelantikan Pengurus 2026–2031, dan PEVS 2026.',
    type: 'website',
    locale: 'id_ID',
    url: '/galeri',
    images: [
      {
        url: '/assets/gallery/pevs-2026/day-1/001.webp',
        width: 2048,
        height: 1365,
        alt: 'Dokumentasi PEVS 2026 PERIKLINDO',
      },
    ],
  },
};

function GalleryGridFallback() {
  return (
    <section id="arsip-galeri" className="py-14 md:py-20 lg:py-24 bg-surface-sky">
      <div className="container-main animate-pulse">
        <div className="mb-8">
          <div className="h-8 w-64 bg-slate-200 rounded mb-3" />
          <div className="h-4 w-96 max-w-full bg-slate-200 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mb-10">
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
      <GalleryHero albums={galleryAlbums} />
      <Suspense fallback={<GalleryGridFallback />}>
        <GalleryGrid albums={galleryAlbums} />
      </Suspense>
    </>
  );
}
