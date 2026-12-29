import Image from 'next/image';
import { ArrowDown, FileDown } from 'lucide-react';
import ScrollReveal from '@/components/shared/ScrollReveal';
import SectionHeader from '@/components/shared/SectionHeader';
import { orgMembers } from '@/data/mock-data';
import { cn } from '@/lib/utils';
import type { OrgDivisionCode, OrgMember } from '@/types';

const PDF_URL = '/assets/documents/struktur-organisasi-periklindo-2026-2031.pdf';

const DIVISION_CODES: OrgDivisionCode[] = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
];

const DESKTOP_DIVISION_COLUMNS: [OrgDivisionCode, OrgDivisionCode][] = [
  ['I', 'V'],
  ['II', 'VI'],
  ['III', 'VII'],
  ['IV', 'VIII'],
];

interface DivisionGroup {
  code: OrgDivisionCode;
  name: string;
  head?: OrgMember;
  staff: OrgMember[];
}

function DivisionBox({
  division,
  className,
}: {
  division: DivisionGroup;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-sky-400/35 bg-white/[0.04] overflow-hidden flex flex-col',
        className
      )}
    >
      <div className="bg-sky-500/20 border-b border-sky-400/25 px-3.5 py-2.5">
        <h4 className="text-xs font-extrabold uppercase tracking-wide text-white leading-snug">
          {division.code}. {division.name.toUpperCase()}
        </h4>
      </div>

      <div className="p-3.5 space-y-2.5 flex-1">
        {division.head && (
          <p className="text-sky-300 font-bold text-xs sm:text-sm leading-snug">
            Ketua: {division.head.fullName}
          </p>
        )}

        {division.staff.length > 0 && (
          <ol className="space-y-1 text-slate-200 text-xs sm:text-sm">
            {division.staff.map((member, index) => (
              <li key={member.id} className="flex items-start gap-1.5 leading-snug">
                <span className="text-sky-300/80 font-semibold tabular-nums shrink-0">
                  {index + 1}.
                </span>
                <span>{member.fullName}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export default function OrgChartInteractive() {
  const pembina = orgMembers
    .filter((m) => m.level === 'Dewan Pembina')
    .sort((a, b) => a.order - b.order);
  const pembinaHead = pembina[0];
  const pembinaMembers = pembina.slice(1);

  const ketuaUmum = orgMembers.find((m) => m.category === 'ketua-umum');
  const ketuaDewanPengawas = orgMembers.find((m) => m.level === 'Dewan Pengawas');

  const penasihat = orgMembers
    .filter((m) => m.level === 'Dewan Penasihat')
    .sort((a, b) => a.order - b.order);
  const penasihatHead = penasihat[0];
  const penasihatMembers = penasihat.slice(1);

  const wakilKetuaUmum = orgMembers
    .filter((m) => m.level === 'Wakil Ketua Umum')
    .sort((a, b) => a.order - b.order);

  const kesekjenanBendahara = orgMembers
    .filter((m) => m.level === 'Kesekjenan & Bendahara')
    .sort((a, b) => a.order - b.order);

  const sekretariat = orgMembers
    .filter((m) => m.level === 'Sekretariat')
    .sort((a, b) => a.order - b.order);

  const divisions: DivisionGroup[] = DIVISION_CODES.map((code) => {
    const members = orgMembers
      .filter((m) => m.divisionCode === code)
      .sort((a, b) => a.order - b.order);
    const head = members.find((m) => m.category === 'ketua-bidang');
    const staff = members.filter((m) => m.category === 'anggota-bidang');
    const name = head?.divisionName ?? members[0]?.divisionName ?? `Bidang ${code}`;
    return { code, name, head, staff };
  });

  const divisionByCode = Object.fromEntries(
    divisions.map((div) => [div.code, div])
  ) as Record<OrgDivisionCode, DivisionGroup>;

  return (
    <section
      id="struktur-hirarki"
      className="py-14 md:py-20 bg-surface-sky border-b border-surface-border scroll-mt-20"
    >
      <div className="container-main">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-10">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold bg-blue-100 text-[#087BEB] mb-3 border border-blue-200">
                Bagan Resmi Periode 2026–2031
              </div>
              <SectionHeader
                title="Bagan Struktur Organisasi Resmi"
                subtitle={`Susunan lengkap ${orgMembers.length} pengurus PERIKLINDO Periode 2026–2031 sesuai dokumen resmi organisasi, dilengkapi berkas PDF siap unduh.`}
              />
            </div>

            <a
              href={PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy text-white text-xs sm:text-sm font-bold hover:bg-navy-light active:scale-[0.98] transition-all duration-150 min-h-[44px] whitespace-nowrap shadow-md shadow-navy/15 self-start md:self-end"
            >
              <FileDown className="w-4 h-4 text-sky-300 shrink-0" />
              <span>Unduh Bagan Resmi (PDF)</span>
            </a>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <div className="bg-[#06152F] text-white rounded-3xl border border-sky-400/25 shadow-2xl p-5 sm:p-8 lg:p-10">
            {/* Header Papan Bagan */}
            <header className="text-center pb-6 sm:pb-8 mb-6 sm:mb-8 border-b border-sky-400/25">
              <div className="flex justify-center mb-3">
                <Image
                  src="/assets/logo/logo-periklindo-putih.png"
                  alt="Logo PERIKLINDO"
                  width={120}
                  height={48}
                  className="h-11 sm:h-12 w-auto object-contain"
                />
              </div>
              <p className="text-sky-300 text-xs sm:text-sm font-bold tracking-widest uppercase mb-1.5">
                PERKUMPULAN INDUSTRI KENDARAAN LISTRIK INDONESIA
              </p>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight font-[family-name:var(--font-heading)]">
                STRUKTUR ORGANISASI &amp; SUSUNAN PENGURUS PERIODE 2026–2031
              </h3>
            </header>

            {/* Bagian A: Pimpinan Organisasi & Dewan */}
            <div className="mb-6">
              <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-sky-300 mb-3">
                A. PIMPINAN ORGANISASI &amp; DEWAN
              </h4>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Kiri: Dewan Pembina */}
                <div className="lg:col-span-4 rounded-2xl border border-sky-400/35 bg-white/[0.04] overflow-hidden flex flex-col order-2 lg:order-1">
                  <div className="bg-sky-500/20 border-b border-sky-400/25 text-white text-xs sm:text-sm uppercase font-bold tracking-wider text-center py-2.5 px-3">
                    DEWAN PEMBINA
                  </div>
                  <div className="p-4 space-y-2 text-xs sm:text-sm flex-1">
                    {pembinaHead && (
                      <p className="text-sky-300 font-bold leading-snug">
                        Ketua: {pembinaHead.fullName}
                      </p>
                    )}
                    <ul className="space-y-1.5 text-slate-200">
                      {pembinaMembers.map((member) => (
                        <li key={member.id} className="flex items-start gap-2 leading-snug">
                          <span className="text-sky-300 shrink-0" aria-hidden="true">
                            •
                          </span>
                          <span>{member.fullName}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Tengah: Ketua Umum -> Ketua Dewan Pengawas */}
                <div className="lg:col-span-4 flex flex-col justify-between gap-3 order-1 lg:order-2">
                  {ketuaUmum && (
                    <div className="bg-sky-500/15 border-2 border-sky-400/60 rounded-2xl p-5 text-center shadow-lg shadow-sky-500/10">
                      <p className="text-xs font-extrabold uppercase tracking-widest text-sky-300 mb-2">
                        KETUA UMUM
                      </p>
                      <p className="text-lg sm:text-xl lg:text-2xl font-extrabold text-white leading-snug font-[family-name:var(--font-heading)]">
                        {ketuaUmum.fullName}
                      </p>
                    </div>
                  )}

                  <div className="flex justify-center" aria-hidden="true">
                    <ArrowDown className="w-5 h-5 text-sky-400" />
                  </div>

                  {ketuaDewanPengawas && (
                    <div className="bg-white/[0.05] border border-sky-400/35 rounded-2xl p-4 text-center">
                      <p className="text-xs font-extrabold uppercase tracking-widest text-sky-300 mb-2">
                        KETUA DEWAN PENGAWAS
                      </p>
                      <div
                        className="h-0.5 w-full bg-gradient-to-r from-transparent via-sky-400/50 to-transparent mb-2.5"
                        aria-hidden="true"
                      />
                      <p className="text-sm sm:text-base font-bold text-white leading-snug">
                        {ketuaDewanPengawas.fullName}
                      </p>
                    </div>
                  )}
                </div>

                {/* Kanan: Dewan Penasihat */}
                <div className="lg:col-span-4 rounded-2xl border border-sky-400/35 bg-white/[0.04] overflow-hidden flex flex-col order-3">
                  <div className="bg-sky-500/20 border-b border-sky-400/25 text-white text-xs sm:text-sm uppercase font-bold tracking-wider text-center py-2.5 px-3">
                    DEWAN PENASIHAT
                  </div>
                  <div className="p-4 space-y-2 text-xs sm:text-sm flex-1">
                    {penasihatHead && (
                      <p className="text-sky-300 font-bold leading-snug">
                        Ketua: {penasihatHead.fullName}
                      </p>
                    )}
                    <ul className="space-y-1.5 text-slate-200">
                      {penasihatMembers.map((member) => (
                        <li key={member.id} className="flex items-start gap-2 leading-snug">
                          <span className="text-sky-300 shrink-0" aria-hidden="true">
                            •
                          </span>
                          <span>{member.fullName}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Garis konektor horizontal putus-putus di bawah Bagian A (lg+) */}
              <div className="hidden lg:block mt-4 px-16" aria-hidden="true">
                <div className="relative h-4">
                  <div className="absolute inset-x-0 bottom-0 border-t-2 border-dashed border-sky-400/40" />
                  <div className="absolute left-0 top-0 bottom-0 border-l-2 border-dashed border-sky-400/40" />
                  <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 border-l-2 border-dashed border-sky-400/40" />
                  <div className="absolute right-0 top-0 bottom-0 border-l-2 border-dashed border-sky-400/40" />
                </div>
              </div>
            </div>

            {/* Bagian B: Wakil Ketua Umum */}
            <div className="mb-6">
              <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-sky-300 mb-3">
                B. WAKIL KETUA UMUM
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {wakilKetuaUmum.map((member) => (
                  <div
                    key={member.id}
                    className="rounded-xl border border-sky-400/35 bg-white/[0.04] px-3 py-3 text-center flex flex-col justify-center min-h-[74px]"
                  >
                    <p className="text-[10px] text-sky-300 uppercase font-bold tracking-wider mb-1">
                      WAKIL KETUA UMUM
                    </p>
                    <p className="text-sm font-bold text-white leading-snug">
                      {member.fullName}
                    </p>
                  </div>
                ))}
              </div>

              {/* Konektor halus menuju Bagian C */}
              <div className="hidden lg:flex items-center justify-between px-12 mt-3" aria-hidden="true">
                <ArrowDown className="w-4 h-4 text-sky-400/80" />
                <div className="flex-1 mx-3 border-t border-sky-400/40" />
                <ArrowDown className="w-4 h-4 text-sky-400/80" />
              </div>
              <div className="flex lg:hidden justify-center mt-3" aria-hidden="true">
                <ArrowDown className="w-4 h-4 text-sky-400/80" />
              </div>
            </div>

            {/* Bagian C: Kesekjenan, Bendahara & Kesekretariatan */}
            <div className="mb-6">
              <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-sky-300 mb-3">
                C. KESEKJENAN, BENDAHARA &amp; KESEKRETARIATAN
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {kesekjenanBendahara.map((member) => {
                  const isPrimary =
                    member.id === 'om-sekjen' || member.id === 'om-bendum';

                  return (
                    <div
                      key={member.id}
                      className={cn(
                        'rounded-xl overflow-hidden flex flex-col text-center',
                        isPrimary
                          ? 'border border-sky-400/55 bg-sky-500/10'
                          : 'border border-sky-400/35 bg-white/[0.04]'
                      )}
                    >
                      <div
                        className={cn(
                          'px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider',
                          isPrimary
                            ? 'bg-sky-500/20 text-white border-b border-sky-400/25'
                            : 'text-sky-300 pt-3 pb-1'
                        )}
                      >
                        {member.position.toUpperCase()}
                      </div>
                      <div className="px-3 py-2.5 flex-1 flex items-center justify-center">
                        <p className="text-sm font-bold text-white leading-snug">
                          {member.fullName}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Panah vertikal kecil menuju bar Sekretariat */}
              <div className="flex justify-center lg:justify-start lg:pl-16 my-2.5" aria-hidden="true">
                <ArrowDown className="w-4 h-4 text-sky-400/80" />
              </div>

              {/* Bar Full-Width Sekretariat */}
              <div className="rounded-xl border border-sky-400/40 bg-sky-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="font-extrabold text-sky-300 uppercase tracking-wider text-xs shrink-0">
                  SEKRETARIAT
                </span>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-xs sm:text-sm text-slate-200">
                  {sekretariat.map((member, index) => (
                    <div key={member.id} className="flex items-center gap-2 sm:gap-3">
                      {index > 0 && (
                        <span
                          className="hidden sm:inline text-sky-400 font-bold"
                          aria-hidden="true"
                        >
                          •
                        </span>
                      )}
                      <span>
                        {member.position}:{' '}
                        <strong className="text-sky-300 font-bold">
                          {member.fullName}
                        </strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Panah distribusi menuju Bagian D */}
              <div
                className="hidden xl:grid xl:grid-cols-4 gap-4 mt-3 text-center"
                aria-hidden="true"
              >
                {[0, 1, 2, 3].map((col) => (
                  <div key={col} className="flex justify-center">
                    <ArrowDown className="w-4 h-4 text-sky-400/80" />
                  </div>
                ))}
              </div>
              <div className="flex xl:hidden justify-center mt-3" aria-hidden="true">
                <ArrowDown className="w-4 h-4 text-sky-400/80" />
              </div>
            </div>

            {/* Bagian D: Bidang-Bidang Kepengurusan (I-VIII) */}
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-sky-300 mb-3">
                D. BIDANG–BIDANG KEPENGURUSAN (I–VIII)
              </h4>

              {/* Desktop xl+: 4 kolom berpasangan persis PDF (I/V, II/VI, III/VII, IV/VIII) */}
              <div className="hidden xl:grid xl:grid-cols-4 gap-4 items-stretch">
                {DESKTOP_DIVISION_COLUMNS.map(([topCode, bottomCode]) => (
                  <div key={`${topCode}-${bottomCode}`} className="flex flex-col gap-4">
                    <DivisionBox division={divisionByCode[topCode]} />
                    <DivisionBox
                      division={divisionByCode[bottomCode]}
                      className="flex-1"
                    />
                  </div>
                ))}
              </div>

              {/* Mobile & Tablet (< xl): urutan alami Bidang I sampai VIII */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:hidden">
                {divisions.map((division) => (
                  <DivisionBox key={division.code} division={division} />
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
