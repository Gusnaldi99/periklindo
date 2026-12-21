import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminPageLoader from '@/components/admin/AdminPageLoader';
import LoginForm from '@/components/admin/LoginForm';
import SetupStatusPanel from '@/components/admin/SetupStatusPanel';
import { getAdminSession, getAdminSetupStatus } from '@/lib/admin-auth';

export const instant = false;

export const metadata = {
  title: 'Masuk',
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

async function AdminLoginContent({ searchParams }: LoginPageProps) {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin/berita');
  }

  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith('/admin')
      ? params.next
      : '/admin/berita';
  const setup = getAdminSetupStatus();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-electric">
            PERIKLINDO
          </p>
          <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">
            Masuk Admin
          </h1>
        
        </div>


        <LoginForm nextPath={nextPath} disabled={!setup.ready} />

        <p className="mt-6 text-center text-xs text-slate-500">
          <Link href="/" className="font-semibold text-navy hover:text-electric">
            Kembali ke situs publik
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage(props: LoginPageProps) {
  return (
    <Suspense
      fallback={<AdminPageLoader variant="login" />}
    >
      <AdminLoginContent searchParams={props.searchParams} />
    </Suspense>
  );
}
