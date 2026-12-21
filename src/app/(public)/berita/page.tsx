import type { Metadata } from 'next';
import Link from 'next/link';
import NewsHero from '@/components/news/NewsHero';
import NewsFilterBar from '@/components/news/NewsFilterBar';
import {
  getFeaturedNewsPost,
  getSupportingNewsPosts,
} from '@/lib/news';
import { getPublishedNewsArticles } from '@/lib/news-service';

export const metadata: Metadata = {
  title: 'Berita & Publikasi',
  description:
    'Berita resmi PERIKLINDO: kegiatan asosiasi, industri EV, kebijakan & regulasi, kerja sama, dan siaran pers.',
  keywords: [
    'Berita PERIKLINDO',
    'PEVS 2026',
    'Kebijakan Regulasi KBLBB',
    'Siaran pers kendaraan listrik',
    'Moeldoko PERIKLINDO',
  ],
  openGraph: {
    title: 'Berita & Publikasi | PERIKLINDO',
    description:
      'Layout editorial majalah: berita utama, grid pendukung, dan filter kategori resmi PERIKLINDO.',
    type: 'website',
    locale: 'id_ID',
    url: '/berita',
    images: [
      {
        url: '/assets/news/pevs-2026-game-changer.jpg',
        width: 1200,
        height: 675,
        alt: 'Warta PERIKLINDO',
      },
    ],
  },
};

export default async function BeritaPage() {
  const posts = await getPublishedNewsArticles();
  const featured = getFeaturedNewsPost(posts);

  if (!featured) {
    return (
      <section className="bg-navy text-white min-h-[60vh] flex items-center border-b border-navy-light">
        <div className="container-main py-16 md:py-20 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal mb-3">
            Berita & Publikasi
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Belum ada artikel yang dipublikasikan
          </h1>
          <p className="text-base text-slate-300 leading-relaxed mb-8">
            Arsip berita resmi PERIKLINDO akan tampil di halaman ini setelah ada
            artikel yang dipublikasikan.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-electric text-white text-sm font-bold hover:bg-electric-hover min-h-[44px]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    );
  }

  const supporting = getSupportingNewsPosts(posts, featured.id, 4);

  return (
    <>
      <NewsHero featured={featured} supporting={supporting} />
      <NewsFilterBar posts={posts} featuredId={featured.id} />
    </>
  );
}
