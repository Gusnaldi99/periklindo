import type { Metadata } from 'next';
import HeroSection from '@/components/home/HeroSection';
import LeadershipMessage from '@/components/home/LeadershipMessage';
import MemberShowcase from '@/components/home/MemberShowcase';
import StrategicPillars from '@/components/home/StrategicPillars';
import LatestNews from '@/components/home/LatestNews';
import SocialMediaFeed from '@/components/home/SocialMediaFeed';
import CtaSection from '@/components/home/CtaSection';
import { socialPosts } from '@/data/mock-data';
import { getActiveMembers } from '@/lib/member-service';
import { getHomepageNewsHighlights } from '@/lib/news';
import { getPublishedNewsArticles } from '@/lib/news-service';

export const metadata: Metadata = {
  title: 'PERIKLINDO | Perkumpulan Industri Kendaraan Listrik Indonesia',
  description:
    'Portal resmi PERIKLINDO. Asosiasi industri kendaraan listrik Indonesia pengawal Perpres No. 55/2019, mewadahi pabrikan roda 4, roda 2, industri baterai nasional, dan infrastruktur pengisian daya.',
  keywords: [
    'PERIKLINDO',
    'Kendaraan Listrik Indonesia',
    'Asosiasi EV Indonesia',
    'PEVS 2026',
    'Moeldoko PERIKLINDO',
    'Mobil Listrik Indonesia',
    'Motor Listrik Indonesia',
    'Baterai EV Indonesia',
    'Perpres 55 2019',
  ],
  openGraph: {
    title: 'PERIKLINDO - Perkumpulan Industri Kendaraan Listrik Indonesia',
    description:
      'Wadah resmi produsen otomotif, pengembang baterai, dan infrastruktur pengisian daya listrik Indonesia.',
    type: 'website',
    locale: 'id_ID',
    images: [
      {
        url: '/assets/news/pevs-2026-game-changer.jpg',
        width: 1200,
        height: 675,
        alt: 'PERIKLINDO Electric Vehicle Show',
      },
    ],
  },
};

export default async function HomePage() {
  const [newsPosts, members] = await Promise.all([
    getPublishedNewsArticles(),
    getActiveMembers(),
  ]);
  const newsHighlights = getHomepageNewsHighlights(newsPosts, 4);

  return (
    <>
      {/* 1. Cinematic Hero — Glass Stats + dual highlight PEVS & PEVC (#kegiatan) */}
      <HeroSection />

      {/* 2. Industry Consortium Showcase — Infinite Marquee & Category Filter (#anggota) */}
      <MemberShowcase members={members} />

      {/* 3. Institutional Leadership Statement + hierarchy signal */}
      <LeadershipMessage />

      {/* 4. Strategic Pillars / Visual Alur Ekosistem EV */}
      <StrategicPillars />

      {/* 5. Empat sorotan berita setara (terbaru + soft-prioritas resmi dalam ~60 hari) */}
      <LatestNews posts={newsHighlights} />

      {/* 6. Real Documentation Social & Field Activities */}
      <SocialMediaFeed posts={socialPosts} />

      {/* 7. Dual-Track Institutional Gateway (B2B vs Secretariat) */}
      <CtaSection />
    </>
  );
}
