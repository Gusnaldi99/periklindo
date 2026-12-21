type AdminPageLoaderProps = {
  variant?: 'app' | 'login';
};

function Pulse({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-slate-200/90 ${className}`}
      aria-hidden
    />
  );
}

export default function AdminPageLoader({
  variant = 'app',
}: AdminPageLoaderProps) {
  if (variant === 'login') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
        <div
          className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          role="status"
          aria-live="polite"
          aria-label="Memuat halaman masuk"
        >
          <Pulse className="h-3 w-24" />
          <Pulse className="mt-3 h-8 w-48" />
          <Pulse className="mt-3 h-4 w-full" />
          <Pulse className="mt-8 h-11 w-full" />
          <Pulse className="mt-3 h-11 w-full" />
          <Pulse className="mt-5 h-11 w-full bg-slate-300" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800" role="status" aria-live="polite">
      <header className="border-b border-navy/10 bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="font-heading text-sm font-extrabold tracking-wide">
              PERIKLINDO Admin
            </p>
            <p className="text-xs text-slate-300">CMS konten</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden h-9 w-16 animate-pulse rounded-md bg-white/10 sm:block" />
            <div className="hidden h-9 w-20 animate-pulse rounded-md bg-white/10 sm:block" />
            <div className="h-9 w-16 animate-pulse rounded-md bg-white/10" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <span className="sr-only">Memuat panel admin</span>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-2">
            <Pulse className="h-8 w-48" />
            <Pulse className="h-4 w-32" />
          </div>
          <Pulse className="h-11 w-36 bg-slate-300" />
        </div>
        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
          <Pulse className="h-11 w-40" />
        </div>
        <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 border-b border-slate-100 px-3 py-3 last:border-0"
            >
              <Pulse className="size-12 shrink-0 rounded-md" />
              <Pulse className="h-4 w-40" />
              <Pulse className="ml-auto hidden h-4 w-20 sm:block" />
              <Pulse className="size-10 rounded-md" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
