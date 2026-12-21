import { Suspense } from 'react';
import Link from 'next/link';
import { logoutAction } from '@/app/admin/actions';
import AdminNav from '@/components/admin/AdminNav';

type AdminShellProps = {
  email: string;
  pathname: string;
  children: React.ReactNode;
};

export default function AdminShell({
  email,
  pathname,
  children,
}: AdminShellProps) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="border-b border-navy/10 bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="font-heading text-sm font-extrabold tracking-wide">
              PERIKLINDO Admin
            </p>
            <p className="truncate text-xs text-slate-300">CMS konten</p>
          </div>
          <nav className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Suspense
              fallback={
                <>
                  <Link
                    href="/admin/berita"
                    className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-semibold text-white/90 hover:bg-white/10"
                  >
                    Berita
                  </Link>
                  <Link
                    href="/admin/anggota"
                    className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-semibold text-white/90 hover:bg-white/10"
                  >
                    Anggota
                  </Link>
                </>
              }
            >
              <AdminNav initialPath={pathname} />
            </Suspense>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
            >
              Lihat situs
            </Link>
            <span className="hidden text-xs text-slate-400 sm:inline">{email}</span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center rounded-md border border-white/20 px-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Keluar
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
