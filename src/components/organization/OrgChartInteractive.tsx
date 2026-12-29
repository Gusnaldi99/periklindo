'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Landmark,
  Shield,
  Compass,
  Crown,
  Briefcase,
  Layers,
  Sparkles,
} from 'lucide-react';
import ScrollReveal from '@/components/shared/ScrollReveal';
import SectionHeader from '@/components/shared/SectionHeader';
import OrgMemberCard from './OrgMemberCard';
import OrgConnectorBeam from './OrgConnectorBeam';
import OrgTierStepper, { type OrgTierItem } from './OrgTierStepper';
import { orgMembers } from '@/data/mock-data';
import { cn } from '@/lib/utils';
import type { OrgDivisionCode } from '@/types';

type FilterId = 'all' | 'dewan' | 'pimpinan' | 'bidang';

const DIVISION_CODES: OrgDivisionCode[] = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export default function OrgChartInteractive() {
  const shouldReduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [activeTier, setActiveTier] = useState<number>(1);

  const tier1Ref = useRef<HTMLDivElement>(null);
  const tier2Ref = useRef<HTMLDivElement>(null);
  const tier3Ref = useRef<HTMLDivElement>(null);
  const tier4Ref = useRef<HTMLDivElement>(null);
  const tier5Ref = useRef<HTMLDivElement>(null);
  const tier6Ref = useRef<HTMLDivElement>(null);

  const pembina = useMemo(
    () =>
      orgMembers
        .filter((m) => m.level === 'Dewan Pembina')
        .sort((a, b) => a.order - b.order),
    []
  );
  const pengawas = useMemo(
    () =>
      orgMembers
        .filter((m) => m.level === 'Dewan Pengawas')
        .sort((a, b) => a.order - b.order),
    []
  );
  const penasihat = useMemo(
    () =>
      orgMembers
        .filter((m) => m.level === 'Dewan Penasihat')
        .sort((a, b) => a.order - b.order),
    []
  );
  const ketuaUmum = useMemo(
    () => orgMembers.find((m) => m.category === 'ketua-umum'),
    []
  );
  const wakilKetuaUmum = useMemo(
    () =>
      orgMembers
        .filter((m) => m.level === 'Wakil Ketua Umum')
        .sort((a, b) => a.order - b.order),
    []
  );
  const kesekjenanBendahara = useMemo(
    () =>
      orgMembers
        .filter((m) => m.level === 'Kesekjenan & Bendahara')
        .sort((a, b) => a.order - b.order),
    []
  );
  const sekjenBendum = useMemo(
    () =>
      ['om-sekjen', 'om-bendum']
        .map((id) => kesekjenanBendahara.find((m) => m.id === id))
        .filter((m): m is NonNullable<typeof m> => Boolean(m)),
    [kesekjenanBendahara]
  );
  const pendampingKesekjenan = useMemo(
    () =>
      kesekjenanBendahara.filter(
        (m) => m.id !== 'om-sekjen' && m.id !== 'om-bendum'
      ),
    [kesekjenanBendahara]
  );
  const sekretariat = useMemo(
    () =>
      orgMembers
        .filter((m) => m.level === 'Sekretariat')
        .sort((a, b) => a.order - b.order),
    []
  );
  const divisions = useMemo(
    () =>
      DIVISION_CODES.map((code) => {
        const members = orgMembers
          .filter((m) => m.divisionCode === code)
          .sort((a, b) => a.order - b.order);
        const head = members.find((m) => m.category === 'ketua-bidang');
        const staff = members.filter((m) => m.category === 'anggota-bidang');
        const name = head?.divisionName ?? members[0]?.divisionName ?? `Bidang ${code}`;
        return { code, name, head, staff, total: members.length };
      }),
    []
  );

  const totalDewan = pengawas.length + pembina.length + penasihat.length;
  const totalPimpinan =
    (ketuaUmum ? 1 : 0) +
    wakilKetuaUmum.length +
    kesekjenanBendahara.length +
    sekretariat.length;
  const totalBidang = divisions.reduce((sum, d) => sum + d.total, 0);

  const stepperTiers: OrgTierItem[] = useMemo(
    () => [
      {
        tier: 1,
        id: 'tier-1',
        roman: 'I',
        label: 'Dewan Pengawas',
        role: 'Pengawas',
        icon: Shield,
        count: pengawas.length,
      },
      {
        tier: 2,
        id: 'tier-2',
        roman: 'II',
        label: 'Dewan Pembina',
        role: 'Pembina',
        icon: Landmark,
        count: pembina.length,
      },
      {
        tier: 3,
        id: 'tier-3',
        roman: 'III',
        label: 'Dewan Penasihat',
        role: 'Penasihat',
        icon: Compass,
        count: penasihat.length,
      },
      {
        tier: 4,
        id: 'tier-4',
        roman: 'IV',
        label: 'Ketua Umum & Waketum',
        role: 'Pimpinan Utama',
        icon: Crown,
        count: (ketuaUmum ? 1 : 0) + wakilKetuaUmum.length,
      },
      {
        tier: 5,
        id: 'tier-5',
        roman: 'V',
        label: 'Kesekjenan & Sekretariat',
        role: 'Kesekjenan, Bendahara',
        icon: Briefcase,
        count: kesekjenanBendahara.length + sekretariat.length,
      },
      {
        tier: 6,
        id: 'tier-6',
        roman: 'VI',
        label: 'Bidang I–VIII',
        role: 'Bidang Kepengurusan',
        icon: Layers,
        count: totalBidang,
      },
    ],
    [
      pengawas.length,
      pembina.length,
      penasihat.length,
      ketuaUmum,
      wakilKetuaUmum.length,
      kesekjenanBendahara.length,
      sekretariat.length,
      totalBidang,
    ]
  );

  const tierContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: shouldReduceMotion
        ? { duration: 0 }
        : { staggerChildren: 0.06, delayChildren: 0.04 },
    },
  };

  const cardCascadeVariants = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: shouldReduceMotion
        ? { duration: 0.1 }
        : { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  useEffect(() => {
    const tierRefs = [
      { tier: 1, ref: tier1Ref },
      { tier: 2, ref: tier2Ref },
      { tier: 3, ref: tier3Ref },
      { tier: 4, ref: tier4Ref },
      { tier: 5, ref: tier5Ref },
      { tier: 6, ref: tier6Ref },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((e) => e.isIntersecting);
        if (visibleEntries.length > 0) {
          visibleEntries.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          const id = visibleEntries[0].target.id;
          const match = tierRefs.find((t) => `tier-${t.tier}` === id);
          if (match) setActiveTier(match.tier);
        }
      },
      {
        rootMargin: '-20% 0px -30% 0px',
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    );

    tierRefs.forEach(({ ref }) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, [activeFilter]);

  const handleSelectTierFromStepper = (tierNum: number) => {
    setActiveTier(tierNum);
    if (activeFilter !== 'all') {
      if (tierNum <= 3 && activeFilter !== 'dewan') setActiveFilter('all');
      if ((tierNum === 4 || tierNum === 5) && activeFilter !== 'pimpinan') setActiveFilter('all');
      if (tierNum === 6 && activeFilter !== 'bidang') setActiveFilter('all');
    }
  };

  const filterTabs = [
    {
      id: 'all' as const,
      label: 'Seluruh Hierarki',
      count: orgMembers.length,
    },
    {
      id: 'dewan' as const,
      label: 'Dewan',
      count: totalDewan,
    },
    {
      id: 'pimpinan' as const,
      label: 'Pimpinan & Kesekjenan',
      count: totalPimpinan,
    },
    {
      id: 'bidang' as const,
      label: 'Bidang I–VIII',
      count: totalBidang,
    },
  ];

  const renderTierBadge = ({
    active,
    icon: Icon,
    label,
    tone,
  }: {
    active: boolean;
    icon: typeof Landmark;
    label: string;
    tone: 'amber' | 'sky' | 'violet' | 'navy' | 'teal' | 'blue';
  }) => {
    const tones = {
      amber: active
        ? 'bg-amber-100 text-amber-950 border-2 border-amber-400 ring-2 ring-amber-400/40 shadow-xl shadow-amber-500/20 scale-[1.02]'
        : 'bg-amber-50 text-amber-950 border border-amber-300 shadow-sm',
      sky: active
        ? 'bg-sky-100 text-sky-950 border-2 border-sky-400 ring-2 ring-sky-400/40 shadow-xl shadow-sky-500/20 scale-[1.02]'
        : 'bg-sky-50 text-sky-950 border border-sky-300 shadow-sm',
      violet: active
        ? 'bg-violet-100 text-indigo-950 border-2 border-violet-400 ring-2 ring-violet-400/40 shadow-xl shadow-violet-500/20 scale-[1.02]'
        : 'bg-violet-50 text-indigo-950 border border-violet-300 shadow-sm',
      navy: active
        ? 'bg-navy text-white border border-amber-400/80 ring-2 ring-amber-400/50 shadow-xl shadow-amber-500/20 scale-[1.02]'
        : 'bg-navy text-white border border-[#087BEB]/40 shadow-lg shadow-navy/25',
      teal: active
        ? 'bg-emerald-100 text-emerald-950 border-2 border-emerald-400 ring-2 ring-emerald-400/40 shadow-xl shadow-emerald-500/20 scale-[1.02]'
        : 'bg-emerald-50 text-emerald-950 border border-emerald-300 shadow-sm',
      blue: active
        ? 'bg-blue-100 text-blue-950 border-2 border-[#087BEB] ring-2 ring-cyan-400/40 shadow-xl shadow-[#087BEB]/25 scale-[1.02]'
        : 'bg-blue-50 text-blue-950 border border-blue-300 shadow-sm',
    };

    return (
      <div className="flex items-center justify-center gap-3 mb-8">
        <span className="h-px bg-gradient-to-r from-transparent via-slate-300 to-slate-400 w-8 sm:w-24" />
        <div
          className={cn(
            'inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full transition-all duration-300',
            tones[tone]
          )}
        >
          <Icon className="w-4 h-4 shrink-0" />
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-center">
            {label}
          </span>
          {active && <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />}
        </div>
        <span className="h-px bg-gradient-to-l from-transparent via-slate-300 to-slate-400 w-8 sm:w-24" />
      </div>
    );
  };

  return (
    <section
      id="struktur-hirarki"
      className="relative py-16 md:py-20 lg:py-24 bg-surface-sky border-b border-surface-border"
    >
      <OrgTierStepper
        tiers={stepperTiers}
        activeTier={activeTier}
        onSelectTier={handleSelectTierFromStepper}
      />

      <div className="container-main">
        <ScrollReveal>
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold bg-blue-100 text-[#087BEB] mb-3 border border-blue-200">
              <Sparkles className="w-3.5 h-3.5" />
              Kepengurusan PERIKLINDO Periode 2026–2031
            </div>
            <SectionHeader
              title="Bagan Struktur Organisasi Resmi"
              subtitle="Susunan hierarki kepengurusan PERIKLINDO Periode 2026–2031 meliputi Dewan Pengawas, Dewan Pembina, Dewan Penasihat, Ketua Umum, Wakil Ketua Umum, Kesekjenan, Bendahara, Sekretariat, dan delapan bidang kepengurusan (Bidang I–VIII)."
            />
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <div className="flex flex-wrap items-center gap-2 mb-14 p-1.5 bg-white/75 backdrop-blur-sm rounded-xl max-w-max border border-sky-200/90 shadow-xs">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={cn(
                  'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 min-h-[40px] flex items-center gap-2',
                  activeFilter === tab.id
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-slate-600 hover:text-navy hover:bg-surface-ice/80'
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'text-[11px] px-1.5 py-0.5 rounded-full',
                    activeFilter === tab.id
                      ? 'bg-white/20 text-white'
                      : 'bg-surface-sky text-slate-700'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </ScrollReveal>

        <AnimatePresence mode="wait">
          <div key={activeFilter} className="space-y-4">
            {/* Tingkat I — Dewan Pengawas (1) */}
            {(activeFilter === 'all' || activeFilter === 'dewan') && (
              <div id="tier-1" ref={tier1Ref} className="scroll-mt-24 pt-4">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4 }}
                >
                  {renderTierBadge({
                    active: activeTier === 1,
                    icon: Shield,
                    label: 'Dewan Pengawas',
                    tone: 'sky',
                  })}
                </motion.div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-40px' }}
                  variants={tierContainerVariants}
                  className="max-w-md mx-auto"
                >
                  {pengawas.map((member) => (
                    <motion.div key={member.id} variants={cardCascadeVariants} className="h-full">
                      <OrgMemberCard member={member} />
                    </motion.div>
                  ))}
                </motion.div>

                {activeFilter === 'all' && (
                  <OrgConnectorBeam
                    label="Arahan Strategis & Pembinaan Kelembagaan"
                    isActive={activeTier >= 2}
                  />
                )}
              </div>
            )}

            {/* Tingkat II — Dewan Pembina (5) */}
            {(activeFilter === 'all' || activeFilter === 'dewan') && (
              <div id="tier-2" ref={tier2Ref} className="scroll-mt-24 pt-4">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4 }}
                >
                  {renderTierBadge({
                    active: activeTier === 2,
                    icon: Landmark,
                    label: 'Dewan Pembina',
                    tone: 'amber',
                  })}
                </motion.div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-40px' }}
                  variants={tierContainerVariants}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto"
                >
                  {pembina.map((member) => (
                    <motion.div key={member.id} variants={cardCascadeVariants} className="h-full">
                      <OrgMemberCard member={member} />
                    </motion.div>
                  ))}
                </motion.div>

                {activeFilter === 'all' && (
                  <OrgConnectorBeam
                    label="Pertimbangan & Masukan Strategis"
                    isActive={activeTier >= 3}
                  />
                )}
              </div>
            )}

            {/* Tingkat III — Dewan Penasihat (8) */}
            {(activeFilter === 'all' || activeFilter === 'dewan') && (
              <div id="tier-3" ref={tier3Ref} className="scroll-mt-24 pt-4">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4 }}
                >
                  {renderTierBadge({
                    active: activeTier === 3,
                    icon: Compass,
                    label: 'Dewan Penasihat',
                    tone: 'violet',
                  })}
                </motion.div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-40px' }}
                  variants={tierContainerVariants}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
                >
                  {penasihat.map((member) => (
                    <motion.div key={member.id} variants={cardCascadeVariants} className="h-full">
                      <OrgMemberCard member={member} />
                    </motion.div>
                  ))}
                </motion.div>

                {activeFilter === 'all' && (
                  <OrgConnectorBeam
                    label="Garis Komando Pimpinan Organisasi"
                    isActive={activeTier >= 4}
                  />
                )}
              </div>
            )}

            {/* Tingkat IV — Ketua Umum & Wakil Ketua Umum (7) */}
            {(activeFilter === 'all' || activeFilter === 'pimpinan') && (
              <div id="tier-4" ref={tier4Ref} className="scroll-mt-24 pt-4">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4 }}
                >
                  {renderTierBadge({
                    active: activeTier === 4,
                    icon: Crown,
                    label: 'Ketua Umum & Wakil Ketua Umum',
                    tone: 'navy',
                  })}
                </motion.div>

                {ketuaUmum && (
                  <div className="max-w-md mx-auto mb-8">
                    <motion.div
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, margin: '-40px' }}
                      variants={cardCascadeVariants}
                    >
                      <OrgMemberCard member={ketuaUmum} featured />
                    </motion.div>
                  </div>
                )}

                <div className="mb-4 text-center">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/85 border border-sky-200/80 text-navy shadow-2xs">
                    Wakil Ketua Umum
                  </span>
                </div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-40px' }}
                  variants={tierContainerVariants}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto"
                >
                  {wakilKetuaUmum.map((member) => (
                    <motion.div key={member.id} variants={cardCascadeVariants} className="h-full">
                      <OrgMemberCard member={member} />
                    </motion.div>
                  ))}
                </motion.div>

                {activeFilter === 'all' && (
                  <OrgConnectorBeam
                    label="Koordinasi Kesekjenan, Bendahara & Sekretariat"
                    isActive={activeTier >= 5}
                  />
                )}
              </div>
            )}

            {/* Tingkat V — Kesekjenan, Bendahara & Sekretariat (7) */}
            {(activeFilter === 'all' || activeFilter === 'pimpinan') && (
              <div id="tier-5" ref={tier5Ref} className="scroll-mt-24 pt-4">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4 }}
                >
                  {renderTierBadge({
                    active: activeTier === 5,
                    icon: Briefcase,
                    label: 'Kesekjenan, Bendahara & Sekretariat',
                    tone: 'teal',
                  })}
                </motion.div>

                {/* Baris Utama Sejajar: Sekretaris Jenderal & Bendahara Umum */}
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-40px' }}
                  variants={tierContainerVariants}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-6"
                >
                  {sekjenBendum.map((member) => (
                    <motion.div key={member.id} variants={cardCascadeVariants} className="h-full">
                      <OrgMemberCard member={member} />
                    </motion.div>
                  ))}
                </motion.div>

                {/* Baris Pendamping: Wasekjen I, Wasekjen II & Asisten Bendahara */}
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-40px' }}
                  variants={tierContainerVariants}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto mb-8"
                >
                  {pendampingKesekjenan.map((member) => (
                    <motion.div key={member.id} variants={cardCascadeVariants} className="h-full">
                      <OrgMemberCard member={member} />
                    </motion.div>
                  ))}
                </motion.div>

                <div className="max-w-3xl mx-auto rounded-2xl border border-sky-200/80 bg-white/95 shadow-sm shadow-navy/[0.04] p-5 sm:p-6">
                  <div className="mb-4">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-navy">
                      Sekretariat
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {sekretariat.map((member) => (
                      <OrgMemberCard key={member.id} member={member} compact />
                    ))}
                  </div>
                </div>

                {activeFilter === 'all' && (
                  <OrgConnectorBeam
                    label="Distribusi Bidang-Bidang Kepengurusan (I–VIII)"
                    isActive={activeTier >= 6}
                  />
                )}
              </div>
            )}

            {/* Tingkat VI — Bidang-Bidang Kepengurusan I–VIII (37) */}
            {(activeFilter === 'all' || activeFilter === 'bidang') && (
              <div id="tier-6" ref={tier6Ref} className="scroll-mt-24 pt-4">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4 }}
                >
                  {renderTierBadge({
                    active: activeTier === 6,
                    icon: Layers,
                    label: 'Bidang-Bidang Kepengurusan (I–VIII)',
                    tone: 'blue',
                  })}
                </motion.div>

                <div className="space-y-8">
                  {divisions.map((div) => (
                    <div
                      key={div.code}
                      className="rounded-2xl border border-sky-200/80 bg-white/95 p-5 sm:p-6 lg:p-8 shadow-sm shadow-navy/[0.04]"
                    >
                      <div className="flex flex-wrap items-center gap-3 pb-5 mb-6 border-b border-slate-100">
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-lg bg-[#087BEB]/10 text-[#087BEB] border border-[#087BEB]/20 text-xs font-extrabold uppercase tracking-wider shrink-0">
                          Bidang {div.code}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-navy leading-snug">
                          {div.name}
                        </h3>
                      </div>

                      {div.head && (
                        <div className="mb-6">
                          <OrgMemberCard member={div.head} horizontal />
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                          Anggota Bidang {div.code}
                        </p>
                        <div
                          className={cn(
                            'grid grid-cols-1 sm:grid-cols-2 gap-3.5',
                            div.staff.length >= 3 && 'lg:grid-cols-3'
                          )}
                        >
                          {div.staff.map((member) => (
                            <OrgMemberCard
                              key={member.id}
                              member={member}
                              compact
                              hidePosition
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </AnimatePresence>
      </div>
    </section>
  );
}
