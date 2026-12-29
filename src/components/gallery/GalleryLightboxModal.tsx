'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import type { GalleryCategory, GalleryPhoto } from '@/types';
import { isRemoteGalleryImage, resolveGalleryImageSrc } from './utils';

interface GalleryLightboxModalProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  albumTitle: string;
  category: GalleryCategory;
  location?: string;
  dateLabel?: string;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function GalleryLightboxModal({
  photos,
  activeIndex,
  albumTitle,
  category,
  location,
  dateLabel,
  onClose,
  onNavigate,
}: GalleryLightboxModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const photo = activeIndex !== null ? photos[activeIndex] ?? null : null;
  const isOpen = Boolean(photo);

  useEffect(() => {
    if (!isOpen) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });
    return () => {
      cancelAnimationFrame(frame);
      if (lastFocusedRef.current?.isConnected) {
        lastFocusedRef.current.focus();
      }
      lastFocusedRef.current = null;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || photos.length === 0) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && activeIndex !== null) {
        onNavigate((activeIndex + 1) % photos.length);
      } else if (event.key === 'ArrowLeft' && activeIndex !== null) {
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, photos.length, onClose, onNavigate]);

  const contextLabel = photo?.subGroup ? `${albumTitle} • ${photo.subGroup}` : albumTitle;

  return (
    <AnimatePresence>
      {photo && activeIndex !== null ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-[80] bg-navy/95 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden overscroll-contain"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau ${contextLabel} (${activeIndex + 1} dari ${photos.length})`}
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.1 }
                : { type: 'spring', stiffness: 320, damping: 28 }
            }
            className="relative w-full max-w-5xl h-[min(90dvh,780px)] max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] md:max-h-[calc(100dvh-3rem)] bg-navy-light rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 sm:py-3 border-b border-white/10">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-300">
                  {category}
                </span>
                {photo.subGroup ? (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      •
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal/20 text-teal border border-teal/30">
                      {photo.subGroup}
                    </span>
                  </>
                ) : null}
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-navy-light shrink-0 transition-colors"
                aria-label="Tutup pratinjau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-black flex-1 min-h-0 w-full overflow-hidden">
              <Image
                key={photo.id}
                src={resolveGalleryImageSrc(photo.src)}
                alt={`${contextLabel} • Foto ${activeIndex + 1} dari ${photos.length}`}
                fill
                quality={85}
                decoding="async"
                loading="eager"
                unoptimized={isRemoteGalleryImage(resolveGalleryImageSrc(photo.src))}
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain p-2 sm:p-4"
              />

              {photos.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate((activeIndex - 1 + photos.length) % photos.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-navy/80 text-white border border-white/20 hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-black transition-colors"
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate((activeIndex + 1) % photos.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-navy/80 text-white border border-white/20 hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-black transition-colors"
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              ) : null}
            </div>

            <div className="shrink-0 max-h-[32dvh] overflow-y-auto px-4 sm:px-6 py-3 sm:py-4 bg-navy text-white border-t border-white/10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                    {contextLabel}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                    {dateLabel ? (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-electric" aria-hidden="true" />
                        {dateLabel}
                      </span>
                    ) : null}
                    {location ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                        {location}
                      </span>
                    ) : null}
                  </div>
                </div>

                <span className="font-mono text-xs sm:text-sm font-semibold text-slate-300 bg-white/10 px-3 py-1 rounded-full shrink-0">
                  {activeIndex + 1} / {photos.length}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
