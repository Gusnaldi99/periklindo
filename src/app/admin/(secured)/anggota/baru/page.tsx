import Link from 'next/link';
import MemberForm from '@/components/admin/MemberForm';
import SetupStatusPanel from '@/components/admin/SetupStatusPanel';
import { getAdminSetupStatus } from '@/lib/admin-auth';

export const instant = false;

export const metadata = {
  title: 'Anggota Baru',
};

export default function AdminAnggotaBaruPage() {
  const setup = getAdminSetupStatus();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/anggota"
          className="text-sm font-semibold text-slate-500 hover:text-electric"
        >
          ← Kembali ke daftar
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-navy">
          Anggota baru
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          ID dokumen digenerate otomatis dari nama. Upload logo file-first ke R2
          (folder <code className="rounded bg-slate-100 px-1">members/</code>).
        </p>
      </div>

      {!setup.ready ? <SetupStatusPanel status={setup} /> : null}

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <MemberForm mode="create" />
      </div>
    </div>
  );
}
