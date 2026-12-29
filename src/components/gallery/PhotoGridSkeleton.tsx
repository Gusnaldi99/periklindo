'use client';

export default function PhotoGridSkeleton() {
  return (
    <div
      className="space-y-2 animate-pulse"
      role="status"
      aria-live="polite"
      aria-label="Memuat foto album..."
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="h-36 sm:h-48 rounded-lg bg-sky-100/90 col-span-1 sm:col-span-2" />
        <div className="h-36 sm:h-48 rounded-lg bg-slate-200/80" />
        <div className="h-36 sm:h-48 rounded-lg bg-sky-100/80 hidden sm:block" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <div className="h-36 sm:h-44 rounded-lg bg-slate-200/80" />
        <div className="h-36 sm:h-44 rounded-lg bg-sky-100/90" />
        <div className="h-36 sm:h-44 rounded-lg bg-slate-200/80 hidden sm:block" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="h-36 sm:h-44 rounded-lg bg-sky-100/80" />
        <div className="h-36 sm:h-44 rounded-lg bg-slate-200/80" />
        <div className="h-36 sm:h-44 rounded-lg bg-sky-100/90 col-span-2 hidden sm:block" />
      </div>
      <p className="sr-only">Sedang memuat dokumentasi foto album...</p>
    </div>
  );
}
