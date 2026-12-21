import Link from 'next/link';
import NewsForm from '@/components/admin/NewsForm';
import SetupStatusPanel from '@/components/admin/SetupStatusPanel';
import { getAdminSetupStatus } from '@/lib/admin-auth';

export const instant = false;

export const metadata = {
  title: 'Artikel Baru',
};

export default function AdminBeritaBaruPage() {
  const setup = getAdminSetupStatus();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/berita"
          className="text-sm font-semibold text-slate-500 hover:text-electric"
        >
          ← Kembali ke daftar
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-navy">
          Artikel baru
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Konten memakai paragraf kosong antar blok dan kutipan diawali tanda{' '}
          <code className="rounded bg-slate-100 px-1">&gt;</code> — sama dengan
          renderer publik.
        </p>
      </div>

      {!setup.ready ? <SetupStatusPanel status={setup} /> : null}

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <NewsForm mode="create" />
      </div>
    </div>
  );
}
