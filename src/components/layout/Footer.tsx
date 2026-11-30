'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  ArrowUp,
  Landmark,
  Scale,
} from 'lucide-react';
import { cn } from '@/lib/utils';

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const navGroups = [
  {
    title: 'Organisasi',
    links: [
      { href: '/tentang-kami', label: 'Tentang Kami' },
      { href: '/struktur-organisasi', label: 'Struktur Organisasi' },
      { href: '/faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Publikasi',
    links: [
      { href: '/berita', label: 'Berita' },
      { href: '/galeri', label: 'Galeri' },
      { href: '/kontak', label: 'Kontak' },
    ],
  },
];

const ministries = [
  { abbr: 'Kemenperin', name: 'Kementerian Perindustrian' },
  { abbr: 'Kemenhub', name: 'Kementerian Perhubungan' },
  { abbr: 'Kemenko Marves', name: 'Kemenko Maritim & Investasi' },
  { abbr: 'ESDM', name: 'Kementerian ESDM' },
];

const socialLinks = [
  {
    href: 'https://www.instagram.com/periklindo',
    label: 'Instagram PERIKLINDO',
    icon: InstagramIcon,
  },
];

export default function Footer() {
  const shouldReduceMotion = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="relative bg-navy text-slate-400 mt-auto overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #FFFFFF 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />

      <div className="container-main relative py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.2fr] gap-10 lg:gap-12">
          <div>
            <Link href="/" className="inline-block mb-4 group" aria-label="Beranda PERIKLINDO">
              <Image
                src="/assets/logo/logo-periklindo-putih.png"
                alt="PERIKLINDO"
                width={130}
                height={80}
                className="h-12 w-auto object-contain transition-opacity duration-150 group-hover:opacity-90"
              />
            </Link>
            <p className="text-sm leading-relaxed max-w-sm mb-5">
              Perkumpulan Industri Kendaraan Listrik Indonesia. Mewadahi pabrikan, rantai pasok baterai, dan infrastruktur SPKLU guna akselerasi ekosistem KBLBB nasional.
            </p>
            <blockquote className="max-w-sm rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-start gap-2.5">
                <Scale className="w-4 h-4 text-electric shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-slate-300">
                  Berdiri sejak 2021 berdasarkan SK Kemenkumham RI &amp; Pengawal Perpres No. 55/2019. AD/ART disahkan sebagai perkumpulan berbadan hukum resmi.
                </p>
              </div>
            </blockquote>
          </div>

          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="text-white font-medium text-sm mb-4">{group.title}</p>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <motion.div
                      whileHover={shouldReduceMotion ? undefined : { y: -2, color: '#0066FF' }}
                      transition={{ duration: 0.15 }}
                      className="inline-block"
                    >
                      <Link href={link.href} className="text-sm text-slate-400 hover:text-white transition-colors duration-150">
                        {link.label}
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-white font-medium text-sm mb-4">Kontak Resmi</p>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-electric shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Gedung Pusat Niaga, Lantai 4, Arena Jakarta International Expo (JIExpo), Jl. Benyamin Sueb No. 1
                  <br />
                  Pademangan Timur, Kecamatan Pademangan, Jakarta Pusat 10620, DKI Jakarta, Indonesia
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-electric shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href="mailto:periklindo21@gmail.com"
                  className="hover:text-white transition-colors duration-150"
                >
                  periklindo21@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-2">
                  <div className="block">
                    <span className="text-xs text-slate-400 block font-medium">Call Center &amp; WhatsApp Sekretariat:</span>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <a
                        href="tel:+6287789703728"
                        className="font-semibold text-white hover:text-teal transition-colors duration-150"
                      >
                        +62 877-8970-3728
                      </a>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <a
                        href="https://wa.me/6287789703728"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-teal hover:underline"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Senin–Jumat, 08.00–17.00 WIB
                  <br />
                  <span className="text-slate-500">Sabtu–Minggu tutup</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 mb-4">
            Mitra Pendukung Kementerian
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ministries.map((ministry) => (
              <div
                key={ministry.abbr}
                className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-3"
              >
                <Landmark className="w-4 h-4 text-electric shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-white leading-tight">{ministry.abbr}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{ministry.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-700/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-xs text-slate-500">
            &copy; 2026 PERIKLINDO. Seluruh hak cipta dilindungi.
          </p>

          <div className="flex items-center gap-3">
            {socialLinks.map((social) => {
              const Icon = social.icon;
              return (
                <motion.a
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  whileHover={shouldReduceMotion ? undefined : { y: -2, color: '#0066FF' }}
                  transition={{ duration: 0.15 }}
                  className={cn(
                    'inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/10 text-slate-400',
                    'hover:border-electric/40 hover:bg-white/5 min-w-[44px] min-h-[44px]'
                  )}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </motion.a>
              );
            })}

            <motion.button
              type="button"
              onClick={scrollToTop}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              whileHover={shouldReduceMotion ? undefined : { y: -2 }}
              aria-label="Kembali ke atas"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-electric text-white shadow-md shadow-electric/30 hover:bg-electric-hover min-w-[44px] min-h-[44px] transition-colors duration-150"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </motion.button>
          </div>
        </div>
      </div>
    </footer>
  );
}
