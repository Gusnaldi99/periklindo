import Link from 'next/link';
import { ArrowDown, FileDown, Layers, ShieldCheck } from 'lucide-react';
import ScrollReveal from '@/components/shared/ScrollReveal';
import { orgMembers } from '@/data/mock-data';

export default function OrgHero() {
  const pembinaCount = orgMembers.filter((m) => m.level === 'Dewan Pembina').length;
  const pengawasCount = orgMembers.filter((m) => m.level === 'Dewan Pengawas').length;
  const penasihatCount = orgMembers.filter((m) => m.level === 'Dewan Penasihat').length;
  const pimpinanSekretariatCount = orgMembers.filter(
    (m) =>
      m.level === 'Pimpinan Inti' ||
      m.level === 'Wakil Ketua Umum' ||
      m.level === 'Kesekjenan & Bendahara' ||
      m.level === 'Sekretariat'
  ).length;
  const bidangCount = orgMembers.filter((m) => m.level === 'Bidang Kepengurusan').length;

  return (
    <section className="relative bg-[#06152F] text-white overflow-hidden py-14 sm:py-18 md:py-20 lg:py-24 border-b border-white/10">
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #FFFFFF 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
        aria-hidden="true"
      />

      <div
        className="absolute -top-32 -right-32 w-96 h-96 bg-[#087BEB]/15 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-32 -left-32 w-96 h-96 bg-teal/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="container-main relative z-10">
        <ScrollReveal delay={50}>
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 text-xs sm:text-sm text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors duration-150">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true" className="text-slate-600">
                /
              </li>
              <li className="text-white font-medium" aria-current="page">
                Struktur Organisasi
              </li>
            </ol>
          </nav>
        </ScrollReveal>

        <div className="max-w-4xl">
          <ScrollReveal delay={100}>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#087BEB]/15 text-blue-300 border border-[#087BEB]/30 mb-5">
              <ShieldCheck className="w-3.5 h-3.5 text-teal" />
              <span>
                Kepengurusan Resmi Periode 2026–2031 • {orgMembers.length} Pengurus
              </span>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={180}>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.18] mb-6">
              Kepengurusan PERIKLINDO Periode 2026–2031
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={260}>
            <p className="text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed mb-8 max-w-4xl font-normal">
              Kepengurusan PERIKLINDO Periode 2026–2031 dipimpin oleh Jenderal TNI
              (Purn.) Dr. Moeldoko selaku Ketua Umum, dengan Dr. H. Bambang Soesatyo,
              S.H., S.E., M.B.A. sebagai Ketua Dewan Pengawas, serta didukung oleh
              jajaran Dewan Pembina, Dewan Penasihat, Wakil Ketua Umum, Kesekjenan,
              Bendahara, dan Sekretariat. Pelaksanaan program dan pengembangan organisasi
              diperkuat melalui delapan bidang kepengurusan yang mencakup Bidang Pameran
              dan Conference, Bidang Hubungan Antarlembaga dan Internasional, Bidang
              Pengembangan Ekosistem EV, Bidang Teknologi, Penelitian dan Pengembangan
              EV, Bidang Edukasi dan Vokasi, Bidang Hukum, Standarisasi, Sertifikasi dan
              Regulasi, Bidang Data Statistik, serta Bidang Komunikasi Publik.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={320}>
            <div className="flex flex-wrap items-center gap-4 mb-12">
              <a
                href="#struktur-hirarki"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#087BEB] text-white font-semibold text-sm hover:bg-[#0669c9] active:scale-[0.98] transition-all duration-150 min-h-[44px] shadow-md shadow-[#087BEB]/25"
              >
                <span>Lihat Bagan Struktur</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <a
                href="/assets/documents/struktur-organisasi-periklindo-2026-2031.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-sky-400/40 bg-sky-500/15 text-sky-100 font-semibold text-sm hover:bg-sky-500/25 active:scale-[0.98] transition-all duration-150 min-h-[44px]"
              >
                <FileDown className="w-4 h-4 text-sky-300" />
                <span>Unduh PDF Resmi</span>
              </a>

              <a
                href="#tupoksi"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-white/15 bg-white/5 text-slate-200 font-semibold text-sm hover:bg-white/10 active:scale-[0.98] transition-all duration-150 min-h-[44px]"
              >
                <Layers className="w-4 h-4 text-slate-400" />
                <span>Lihat Tugas Bidang I–VIII</span>
              </a>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={380}>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-8 border-t border-white/10">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-amber-300 mb-0.5">
                {pembinaCount}
              </p>
              <p className="text-xs text-slate-400 font-medium">Dewan Pembina</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-sky-300 mb-0.5">
                {pengawasCount}
              </p>
              <p className="text-xs text-slate-400 font-medium">Ketua Dewan Pengawas</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-violet-300 mb-0.5">
                {penasihatCount}
              </p>
              <p className="text-xs text-slate-400 font-medium">Dewan Penasihat</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-white mb-0.5">
                {pimpinanSekretariatCount}
              </p>
              <p className="text-xs text-slate-400 font-medium">Pimpinan &amp; Sekretariat</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#087BEB] mb-0.5">
                {bidangCount}
              </p>
              <p className="text-xs text-slate-400 font-medium">Pengurus Bidang I–VIII</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-emerald-400 mb-0.5">
                2026–2031
              </p>
              <p className="text-xs text-slate-400 font-medium">Masa Bakti</p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
