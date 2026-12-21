import Link from 'next/link';
import { notFound } from 'next/navigation';
import MemberForm from '@/components/admin/MemberForm';
import SetupStatusPanel from '@/components/admin/SetupStatusPanel';
import { getAdminSetupStatus } from '@/lib/admin-auth';
import { getAdminMemberById } from '@/lib/member-service';

export const instant = false;

export const metadata = {
  title: 'Edit Anggota',
};

type EditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminAnggotaEditPage({ params }: EditPageProps) {
  const { id } = await params;
  const setup = getAdminSetupStatus();
  const member = await getAdminMemberById(id);

  if (!member) {
    if (!setup.firebaseConfigured) {
      return (
        <div className="space-y-4">
          <Link
            href="/admin/anggota"
            className="text-sm font-semibold text-slate-500 hover:text-electric"
          >
            ← Kembali ke daftar
          </Link>
          <SetupStatusPanel status={setup} />
          <p className="text-sm text-slate-600">
            Anggota tidak dapat dimuat sebelum Firebase terhubung.
          </p>
        </div>
      );
    }
    notFound();
  }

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
          Edit anggota
        </h1>
        <p className="mt-1 text-sm text-slate-600">{member.name}</p>
      </div>

      {!setup.ready ? <SetupStatusPanel status={setup} /> : null}

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <MemberForm mode="edit" initial={member} />
      </div>
    </div>
  );
}
