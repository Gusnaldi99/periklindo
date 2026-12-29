'use client';

import Link from 'next/link';
import { Quote, ArrowRight, BadgeCheck, Users } from 'lucide-react';
import ScrollReveal from '@/components/shared/ScrollReveal';

/** Hierarchy signal sesuai bagan kepengurusan 2026–2031. */
const hierarchyChips = [
  {
    label: 'Dewan Pembina',
    href: '/struktur-organisasi#tier-1',
    hint: 'Arahan strategis',
  },
  {
    label: 'Dewan Pengawas',
    href: '/struktur-organisasi#tier-2',
    hint: 'Pengawasan tata kelola',
  },
  {
    label: 'Dewan Penasihat',
    href: '/struktur-organisasi#tier-3',
    hint: 'Masukan strategis',
  },
  {
    label: 'Pimpinan & Bidang',
    href: '/struktur-organisasi#tier-4',
    hint: 'Eksekutif & Bidang I–VIII',
  },
] as const;

export default function LeadershipMessage() {
  return (
    <section className="relative py-16 md:py-24 bg-surface-sky border-b border-surface-border overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse_at_top_right, rgba(8,123,235,0.08),transparent_50%)',
        }}
        aria-hidden="true"
      />

      <div className="container-main relative z-10">
        <ScrollReveal>
          <div className="relative rounded-3xl border border-white/10 bg-[#06152F] p-6 sm:p-10 lg:p-12 shadow-xl overflow-hidden">
            <div
              className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[#087BEB]/18 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#00C8F5]/10 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#00C8F5]">
                  <Quote className="w-6 h-6" />
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-xs font-bold text-emerald-400">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>Periode 2026–2031</span>
                </div>
              </div>

              <blockquote className="text-xl sm:text-2xl lg:text-[1.9rem] font-medium text-[#DCEBFA] leading-relaxed tracking-tight max-w-4xl">
                &ldquo;Kendaraan listrik bukan sekadar inovasi transportasi, melainkan{' '}
                <span className="text-[#00C8F5] font-semibold">game changer</span>{' '}
                bagi kedaulatan industri dan kemandirian energi bersih Indonesia.&rdquo;
              </blockquote>

              <p className="mt-6 text-sm sm:text-base text-slate-400 leading-relaxed max-w-3xl">
                Di bawah kepemimpinan Ketua Umum, PERIKLINDO memperkuat sinergi
                industri, pemerintah, dan mitra strategis untuk akselerasi ekosistem
                kendaraan listrik nasional.
              </p>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                    Jenderal TNI (Purn.) Dr. Moeldoko
                  </h3>
                  <p className="mt-0.5 text-sm font-semibold text-[#00C8F5]">
                    Ketua Umum PERIKLINDO
                  </p>
                </div>

                <Link
                  href="/struktur-organisasi"
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#087BEB] text-white text-sm font-bold hover:bg-[#0669c9] active:scale-[0.98] transition-all duration-300 min-h-[44px] shadow-lg shadow-[#087BEB]/25 self-start sm:self-auto"
                >
                  <span>Lihat Struktur Pengurus Lengkap</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Multi-figur hierarchy signal — PDF Hal. 8 */}
        <ScrollReveal delay={120}>
          <div className="mt-8 sm:mt-10 rounded-2xl border border-[#06152F]/10 bg-[#06152F] p-5 sm:p-6 shadow-lg">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#00C8F5] shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Hierarki Kepemimpinan Asosiasi
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-xl">
                    PERIKLINDO dipimpin kolektif melalui Dewan Pembina, Dewan Pengawas,
                    Dewan Penasihat, serta jajaran pimpinan dan delapan bidang kepengurusan —
                    bukan satu figur saja.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {hierarchyChips.map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.href}
                    className="inline-flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-[#087BEB]/45 hover:bg-white/[0.08] transition-colors min-h-[44px]"
                  >
                    <span className="text-xs font-bold text-white">{chip.label}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{chip.hint}</span>
                  </Link>
                ))}
                <Link
                  href="/struktur-organisasi#struktur-hirarki"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#00C8F5] hover:text-white transition-colors min-h-[44px]"
                >
                  <span>Lihat struktur lengkap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
