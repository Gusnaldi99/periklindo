'use client';

import { FileText, ArrowUp, Info } from 'lucide-react';
import ScrollReveal from '@/components/shared/ScrollReveal';
import SectionHeader from '@/components/shared/SectionHeader';
import { orgMembers } from '@/data/mock-data';

export default function OrgOfficialDiagramModal() {
  return (
    <section id="bagan-resmi" className="py-16 md:py-20 bg-surface-ice border-b border-surface-border">
      <div className="container-main">
        <ScrollReveal>
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-100 text-teal mb-3 border border-emerald-200">
              <FileText className="w-3.5 h-3.5 text-teal" />
              Status Bagan Visual &amp; Dokumen SK
            </div>
            <SectionHeader
              title="Bagan Visual Resmi Periode 2026–2031"
              subtitle="Versi grafis resolusi tinggi (PNG/PDF) untuk susunan kepengurusan Periode 2026–2031 akan dipublikasikan di bagian ini setelah berkas final tersedia dari sekretariat."
            />
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <div className="rounded-2xl border border-sky-200/80 bg-white/95 shadow-sm shadow-navy/[0.04] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-[#087BEB] flex items-center justify-center shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-navy">
                  Bagan Visual Resmi Menyusul
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Seluruh {orgMembers.length} pengurus pada daftar interaktif di atas telah
                  diselaraskan dengan bagan kepengurusan PERIKLINDO Periode 2026–2031
                  (Dewan Pengawas, Dewan Pembina, Dewan Penasihat, Ketua Umum, Wakil Ketua Umum,
                  Kesekjenan, Bendahara, Sekretariat, dan Bidang I–VIII). Pratinjau dan unduhan
                  gambar bagan visual serta nomor SK bernomor akan ditampilkan setelah dokumen
                  resmi diterima dari sekretariat.
                </p>
              </div>
            </div>

            <a
              href="#struktur-hirarki"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy text-white text-xs sm:text-sm font-bold hover:bg-navy-light transition-colors min-h-[44px] whitespace-nowrap self-start md:self-center"
            >
              <ArrowUp className="w-4 h-4" />
              <span>Lihat Struktur Interaktif</span>
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
