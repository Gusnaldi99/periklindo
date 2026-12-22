'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Presentation,
  Globe2,
  Zap,
  FlaskConical,
  GraduationCap,
  Scale,
  BarChart3,
  Megaphone,
  ChevronDown,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import ScrollReveal from '@/components/shared/ScrollReveal';
import SectionHeader from '@/components/shared/SectionHeader';
import { orgMembers } from '@/data/mock-data';
import { cn } from '@/lib/utils';
import type { OrgDivisionCode } from '@/types';

interface DivisionDutyConfig {
  code: OrgDivisionCode;
  name: string;
  icon: typeof Presentation;
  duties: string[];
}

const divisionConfigs: DivisionDutyConfig[] = [
  {
    code: 'I',
    name: 'Pameran & Conference',
    icon: Presentation,
    duties: [
      'Perencanaan dan penyelenggaraan kegiatan pameran kendaraan listrik PERIKLINDO.',
      'Pengelolaan agenda konferensi dan forum diskusi ekosistem kendaraan listrik.',
      'Koordinasi partisipasi anggota dan mitra dalam kegiatan pameran serta konferensi.',
    ],
  },
  {
    code: 'II',
    name: 'Hubungan Antarlembaga & Internasional',
    icon: Globe2,
    duties: [
      'Membangun koordinasi dan kerja sama kelembagaan dengan kementerian, lembaga, dan asosiasi terkait.',
      'Mengembangkan jejaring kemitraan internasional di sektor kendaraan listrik.',
      'Memfasilitasi dialog dan audiensi lintas pemangku kepentingan nasional maupun global.',
    ],
  },
  {
    code: 'III',
    name: 'Pengembangan Ekosistem EV',
    icon: Zap,
    duties: [
      'Mendorong penguatan ekosistem kendaraan listrik nasional secara terpadu.',
      'Mengoordinasikan sinergi antar pelaku industri, infrastruktur pendukung, dan rantai pasok EV.',
      'Mengidentifikasi peluang percepatan adopsi ekosistem kendaraan listrik bersama anggota.',
    ],
  },
  {
    code: 'IV',
    name: 'Teknologi, Penelitian & Pengembangan EV',
    icon: FlaskConical,
    duties: [
      'Mengoordinasikan kajian teknologi dan inovasi kendaraan listrik bagi anggota perkumpulan.',
      'Mendorong kegiatan penelitian dan pengembangan ekosistem kendaraan listrik.',
      'Menjalin sinergi kajian teknis bersama lembaga riset, perguruan tinggi, dan pelaku industri.',
    ],
  },
  {
    code: 'V',
    name: 'Edukasi & Vokasi',
    icon: GraduationCap,
    duties: [
      'Menyusun dan mendorong program edukasi mengenai kendaraan listrik bagi masyarakat dan pemangku kepentingan.',
      'Mendukung penguatan pendidikan vokasi serta pengembangan kompetensi sumber daya manusia di bidang EV.',
      'Membangun kolaborasi dengan institusi pendidikan dan pelatihan terkait teknologi kendaraan listrik.',
    ],
  },
  {
    code: 'VI',
    name: 'Hukum, Standarisasi, Sertifikasi & Regulasi',
    icon: Scale,
    duties: [
      'Mengkaji aspek hukum dan regulasi yang berkaitan dengan industri kendaraan listrik nasional.',
      'Mendorong harmonisasi standarisasi dan proses sertifikasi bagi produk serta ekosistem EV.',
      'Memberikan masukan teknis dan regulasi kepada pemangku kebijakan atas nama perkumpulan.',
    ],
  },
  {
    code: 'VII',
    name: 'Data Statistik',
    icon: BarChart3,
    duties: [
      'Menghimpun dan mengelola data statistik terkait perkembangan industri kendaraan listrik.',
      'Menyusun pemetaan data ekosistem EV sebagai rujukan internal pengurus dan anggota.',
      'Mendukung penyediaan informasi berbasis data untuk kebutuhan koordinasi kelembagaan.',
    ],
  },
  {
    code: 'VIII',
    name: 'Komunikasi Publik',
    icon: Megaphone,
    duties: [
      'Mengelola strategi komunikasi publik dan penyampaian informasi resmi PERIKLINDO.',
      'Membangun hubungan kelembagaan dengan media massa serta kanal informasi publik.',
      'Menyelaraskan narasi publik dan diseminasi kegiatan perkumpulan kepada masyarakat.',
    ],
  },
];

export default function OrgDutiesAccordion() {
  const shouldReduceMotion = useReducedMotion();

  const divisions = useMemo(
    () =>
      divisionConfigs.map((cfg) => {
        const head = orgMembers.find(
          (m) => m.divisionCode === cfg.code && m.category === 'ketua-bidang'
        );
        const memberCount = orgMembers.filter((m) => m.divisionCode === cfg.code).length;
        return {
          ...cfg,
          id: `bidang-${cfg.code.toLowerCase()}`,
          headName: head?.fullName ?? '-',
          memberCount,
        };
      }),
    []
  );

  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'bidang-i': true,
    'bidang-ii': true,
  });

  const toggleAccordion = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const allOpen: Record<string, boolean> = {};
    divisions.forEach((d) => {
      allOpen[d.id] = true;
    });
    setOpenIds(allOpen);
  };

  const collapseAll = () => setOpenIds({});

  return (
    <section id="tupoksi" className="py-16 md:py-20 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="container-main">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-semibold bg-blue-100 text-[#087BEB] mb-3 border border-blue-200">
                Ruang Lingkup Bidang I–VIII
              </div>
              <SectionHeader
                title="Tugas Pokok & Ruang Lingkup Bidang"
                subtitle="Delapan bidang kepengurusan PERIKLINDO Periode 2026–2031 menjalankan fungsi operasional perkumpulan sesuai mandat masing-masing bidang."
              />
            </div>

            <div className="flex items-center gap-2 self-start md:self-end">
              <button
                type="button"
                onClick={expandAll}
                className="px-3 py-2 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 min-h-[40px]"
              >
                Buka Semua
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="px-3 py-2 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 min-h-[40px]"
              >
                Tutup Semua
              </button>
            </div>
          </div>
        </ScrollReveal>

        <div className="space-y-3">
          {divisions.map((div, index) => {
            const Icon = div.icon;
            const isOpen = !!openIds[div.id];

            return (
              <ScrollReveal key={div.id} delay={index * 35}>
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                  <button
                    type="button"
                    onClick={() => toggleAccordion(div.id)}
                    className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left hover:bg-slate-50 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-[#087BEB] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                          Bidang {div.code} &bull; {div.memberCount} Pengurus
                        </p>
                        <h3 className="text-base sm:text-lg font-bold text-navy leading-snug">
                          {div.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Ketua Bidang: {div.headName}</span>
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={cn(
                        'w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={shouldReduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 border-t border-slate-100">
                          <ul className="pt-4 space-y-2.5">
                            {div.duties.map((duty) => (
                              <li
                                key={duty}
                                className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                              >
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{duty}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
