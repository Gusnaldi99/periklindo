import type { Metadata } from 'next';
import OrgHero from '@/components/organization/OrgHero';
import OrgChartInteractive from '@/components/organization/OrgChartInteractive';
import OrgDutiesAccordion from '@/components/organization/OrgDutiesAccordion';
import OrgCta from '@/components/organization/OrgCta';

export const metadata: Metadata = {
  title: 'Struktur Organisasi | PERIKLINDO - Perkumpulan Industri Kendaraan Listrik Indonesia',
  description:
    'Kepengurusan PERIKLINDO Periode 2026–2031: Pimpinan Organisasi & Dewan (Dewan Pembina, Ketua Umum Jenderal TNI (Purn.) Dr. Moeldoko, Ketua Dewan Pengawas, Dewan Penasihat), Wakil Ketua Umum, Kesekjenan, Bendahara, Sekretariat, dan Bidang I–VIII.',
  keywords: [
    'Struktur Organisasi Periklindo',
    'Pengurus Periklindo',
    'Ketua Umum Moeldoko',
    'Dewan Pengawas PERIKLINDO',
    'Dewan Pembina PERIKLINDO',
    'Dewan Penasihat PERIKLINDO',
    'Bambang Soesatyo',
    'Ir. I Gusti Putu Suryawirawan',
    'Jerry Hermawan Lo',
    'Tenggono Chuandra Phoa',
    'Eddy Susanto Soepadmo',
    'Tan Cing Hok',
    'Pengurus PERIKLINDO 2026-2031',
  ],
  openGraph: {
    title: 'Kepengurusan PERIKLINDO Periode 2026–2031',
    description:
      'Susunan kepengurusan resmi Perkumpulan Industri Kendaraan Listrik Indonesia Periode 2026–2031, meliputi Pimpinan Organisasi & Dewan, Wakil Ketua Umum, Kesekjenan, Bendahara, Sekretariat, dan Bidang I–VIII.',
    type: 'website',
    locale: 'id_ID',
  },
};

export default function StrukturOrganisasiPage() {
  return (
    <>
      <OrgHero />
      <OrgChartInteractive />
      <OrgDutiesAccordion />
      <OrgCta />
    </>
  );
}
