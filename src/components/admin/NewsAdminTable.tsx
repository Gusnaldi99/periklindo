'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  deleteNewsAction,
  togglePublishAction,
} from '@/app/admin/berita/actions';
import { formatDateId } from '@/lib/content';
import { isNewsPublished } from '@/lib/news';
import type { NewsPost } from '@/types';

type NewsAdminTableProps = {
  articles: NewsPost[];
};

export default function NewsAdminTable({ articles }: NewsAdminTableProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (articles.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
        Belum ada artikel di Firestore untuk filter ini.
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
              <th className="px-3 py-3 font-semibold">Judul</th>
              <th className="px-3 py-3 font-semibold">Kategori</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Featured</th>
              <th className="px-3 py-3 font-semibold">Tanggal</th>
              <th className="px-3 py-3 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((article) => {
              const published = isNewsPublished(article);
              return (
                <tr
                  key={article.id}
                  className="border-b border-slate-100 align-top last:border-0"
                >
                  <td className="px-3 py-3">
                    <p className="font-semibold text-navy">{article.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{article.slug}</p>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{article.category}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-md px-2 py-1 text-xs font-bold ${
                        published
                          ? 'bg-teal/15 text-teal-hover'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {published ? 'Terbit' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-600">
                    {article.isFeatured ? 'Ya' : '—'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">
                    {formatDateId(article.publishedAt, 'short')}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/berita/${article.id}`}
                        className="inline-flex min-h-[40px] items-center rounded-md border border-slate-300 px-2.5 text-xs font-semibold text-navy hover:border-electric hover:text-electric"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => {
                          setError(null);
                          startTransition(async () => {
                            const formData = new FormData();
                            formData.set('id', article.id);
                            formData.set(
                              'nextPublished',
                              published ? 'false' : 'true'
                            );
                            const result = await togglePublishAction(formData);
                            if (!result.ok) {
                              setError(result.error ?? 'Gagal mengubah status.');
                              return;
                            }
                            router.refresh();
                          });
                        }}
                        className="inline-flex min-h-[40px] items-center rounded-md border border-slate-300 px-2.5 text-xs font-semibold text-navy hover:border-electric hover:text-electric disabled:opacity-60"
                      >
                        {published ? 'Jadikan draft' : 'Terbitkan'}
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => {
                          const confirmed = window.confirm(
                            `Hapus artikel “${article.title}”? Tindakan ini tidak dapat dibatalkan.`
                          );
                          if (!confirmed) return;

                          setError(null);
                          startTransition(async () => {
                            const formData = new FormData();
                            formData.set('id', article.id);
                            const result = await deleteNewsAction(formData);
                            if (!result.ok) {
                              setError(result.error ?? 'Gagal menghapus.');
                              return;
                            }
                            router.refresh();
                          });
                        }}
                        className="inline-flex min-h-[40px] items-center rounded-md border border-red-200 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        Hapus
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
