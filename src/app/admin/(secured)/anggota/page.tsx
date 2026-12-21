import Link from 'next/link';
import MemberAdminTable from '@/components/admin/MemberAdminTable';
import SetupStatusPanel from '@/components/admin/SetupStatusPanel';
import { getAdminSetupStatus } from '@/lib/admin-auth';
import { MEMBER_CATEGORIES, isMemberActive, isMemberCategory } from '@/lib/members';
import { listAdminMembers } from '@/lib/member-service';

export const instant = false;

export const metadata = {
  title: 'Kelola Anggota',
};

type AnggotaAdminPageProps = {
  searchParams: Promise<{ category?: string; status?: string }>;
};

export default async function AdminAnggotaPage({
  searchParams,
}: AnggotaAdminPageProps) {
  const params = await searchParams;
  const categoryFilter = isMemberCategory(params.category)
    ? params.category
    : 'all';
  const statusFilter =
    params.status === 'active' || params.status === 'inactive'
      ? params.status
      : 'all';

  const setup = getAdminSetupStatus();
  const list = await listAdminMembers();

  const filtered = list.members.filter((member) => {
    if (categoryFilter !== 'all' && member.category !== categoryFilter) {
      return false;
    }
    const active = isMemberActive(member);
    if (statusFilter === 'active' && !active) return false;
    if (statusFilter === 'inactive' && active) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Kelola anggota industri
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            CRUD merek anggota (`MemberBrand`) untuk marquee dan filter beranda.
            Seed massal menunggu C09.
          </p>
        </div>
        <Link
          href="/admin/anggota/baru"
          className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric px-4 text-sm font-bold text-white hover:bg-electric-hover"
        >
          Tambah anggota
        </Link>
      </div>

      {!setup.ready || list.source === 'unavailable' ? (
        <SetupStatusPanel status={setup} />
      ) : null}

      {list.message ? (
        <p className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
          {list.message}
        </p>
      ) : null}

      <form className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Kategori
          </label>
          <select
            id="filter-category"
            name="category"
            defaultValue={categoryFilter}
            className="min-h-[44px] rounded-md border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">Semua</option>
            {MEMBER_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="filter-status"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Status
          </label>
          <select
            id="filter-status"
            name="status"
            defaultValue={statusFilter}
            className="min-h-[44px] rounded-md border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">Semua</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center rounded-md border border-slate-300 px-4 text-sm font-semibold text-navy hover:border-electric hover:text-electric"
        >
          Terapkan filter
        </button>
        <p className="w-full text-xs text-slate-500 sm:ml-auto sm:w-auto">
          {filtered.length} anggota
        </p>
      </form>

      <MemberAdminTable members={filtered} />
    </div>
  );
}
