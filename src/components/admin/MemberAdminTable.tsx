'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Eye, EyeOff, ImageIcon, Pencil, Trash2 } from 'lucide-react';
import {
  deleteMemberAction,
  toggleMemberActiveAction,
} from '@/app/admin/anggota/actions';
import { isMemberActive } from '@/lib/members';
import type { MemberBrand } from '@/types';

type MemberAdminTableProps = {
  members: MemberBrand[];
};

function AdminThumb({
  src,
  name,
}: {
  src: string | undefined;
  name: string;
}) {
  const [broken, setBroken] = useState(false);
  const showImage = Boolean(src) && !broken;

  return (
    <div
      className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white sm:size-14"
      aria-hidden={!showImage}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin: URL R2 / lokal; fallback onError
        <img
          src={src}
          alt={name}
          width={56}
          height={56}
          className="max-h-full max-w-full object-contain p-1"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className="flex size-full items-center justify-center text-slate-400">
          <ImageIcon className="size-5" aria-hidden />
        </span>
      )}
    </div>
  );
}

export default function MemberAdminTable({ members }: MemberAdminTableProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (members.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
        Belum ada anggota di Firestore untuk filter ini.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-3 font-semibold">
                <span className="sr-only">Logo</span>
              </th>
              <th className="px-3 py-3 font-semibold">Nama</th>
              <th className="px-3 py-3 font-semibold">Kategori</th>
              <th className="px-3 py-3 font-semibold">Urutan</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const active = isMemberActive(member);
              const toggleLabel = active
                ? 'Sembunyikan dari publik'
                : 'Tampilkan di publik';
              return (
                <tr
                  key={member.id}
                  className="border-b border-slate-100 align-middle last:border-0"
                >
                  <td className="px-3 py-3">
                    <AdminThumb src={member.logoUrl} name={member.name} />
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-navy">{member.name}</p>
                    {member.isFeatured ? (
                      <p className="mt-0.5 text-xs font-medium text-teal-hover">
                        Featured
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3 text-slate-600">{member.category}</td>
                  <td className="px-3 py-3 tabular-nums text-slate-600">
                    {member.order}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-md px-2 py-1 text-xs font-bold ${
                        active
                          ? 'bg-teal/15 text-teal-hover'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/admin/anggota/${member.id}`}
                        aria-label={`Edit ${member.name}`}
                        title="Edit"
                        className="inline-flex size-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-300 text-navy hover:border-electric hover:text-electric"
                      >
                        <Pencil className="size-4" aria-hidden />
                      </Link>
                      <button
                        type="button"
                        disabled={pending}
                        aria-label={toggleLabel}
                        title={toggleLabel}
                        onClick={() => {
                          setError(null);
                          startTransition(async () => {
                            const formData = new FormData();
                            formData.set('id', member.id);
                            formData.set(
                              'nextActive',
                              active ? 'false' : 'true'
                            );
                            const result =
                              await toggleMemberActiveAction(formData);
                            if (!result.ok) {
                              setError(
                                result.error ?? 'Gagal mengubah status.'
                              );
                              return;
                            }
                            router.refresh();
                          });
                        }}
                        className="inline-flex size-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-300 text-navy hover:border-electric hover:text-electric disabled:opacity-60"
                      >
                        {active ? (
                          <EyeOff className="size-4" aria-hidden />
                        ) : (
                          <Eye className="size-4" aria-hidden />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        aria-label={`Hapus ${member.name}`}
                        title="Hapus"
                        onClick={() => {
                          const confirmed = window.confirm(
                            `Hapus anggota “${member.name}”? Tindakan ini tidak dapat dibatalkan.`
                          );
                          if (!confirmed) return;

                          setError(null);
                          startTransition(async () => {
                            const formData = new FormData();
                            formData.set('id', member.id);
                            const result = await deleteMemberAction(formData);
                            if (!result.ok) {
                              setError(result.error ?? 'Gagal menghapus.');
                              return;
                            }
                            router.refresh();
                          });
                        }}
                        className="inline-flex size-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
