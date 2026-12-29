import type { Metadata } from 'next';
import AboutHero from '@/components/about/AboutHero';
import FoundersSection from '@/components/about/FoundersSection';
import VisionMissionSection from '@/components/about/VisionMissionSection';
import StrategicObjectives from '@/components/about/StrategicObjectives';
import HistoryTimeline from '@/components/about/HistoryTimeline';
import StrategicPartnersSection from '@/components/about/StrategicPartnersSection';
import CoreValuesSection from '@/components/about/CoreValuesSection';
import LeadershipSpotlight from '@/components/about/LeadershipSpotlight';
import LegalAndContactSection from '@/components/about/LegalAndContactSection';
import AboutCta from '@/components/about/AboutCta';
import { getActiveMembers } from '@/lib/member-service';

export const metadata: Metadata = {
  title: 'Tentang Kami | PERIKLINDO - Perkumpulan Industri Kendaraan Listrik Indonesia',
  description:
    'Profil resmi PERIKLINDO: sejarah pendirian 25 April 2021, visi misi AD/ART, milestone 2021–2026, dan landasan Perpres No. 55 Tahun 2019 jo. Perpres No. 79 Tahun 2023.',
  keywords: [
    'Tentang Periklindo',
    'Profil Periklindo',
    'Visi Misi Periklindo',
    'Sejarah Periklindo',
    'Moeldoko Periklindo',
    'Asosiasi Kendaraan Listrik Indonesia',
    'Perpres 55 2019',
    'PEVS',
  ],
  openGraph: {
    title: 'Tentang Kami | PERIKLINDO',
    description:
      'Mengenal Perkumpulan Industri Kendaraan Listrik Indonesia, didirikan 25 April 2021 dan berbadan hukum resmi.',
    type: 'website',
    locale: 'id_ID',
  },
};

export default async function TentangKamiPage() {
  const members = await getActiveMembers();

  return (
    <>
      <AboutHero activeMemberCount={members.length} />
      <FoundersSection />
      <VisionMissionSection />
      <StrategicObjectives />
      <HistoryTimeline />
      <StrategicPartnersSection />
      <CoreValuesSection />
      <LeadershipSpotlight />
      <LegalAndContactSection />
      <AboutCta />
    </>
  );
}
