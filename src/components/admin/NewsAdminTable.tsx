'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { EyeOff, ImageIcon, Pencil, Send, Trash2 } from 'lucide-react';
import {
  deleteNewsAction,
  togglePublishAction,
} from '@/app/admin/berita/actions';
import {
  canOptimizeWithNextImage,
  isProxiedMediaPath,
  resolvePublicMediaUrl,
} from '@/lib/media-url';
import { isNewsPublished } from '@/lib/news';
import type { NewsPost } from '@/types';

type NewsAdminTableProps = {
  articles: NewsPost[];
};

function AdminThumb({
  src,
  title,
}: {
  src: string | undefined;
  title: string;
}) {
  const [broken, setBroken] = useState(false);
  const resolvedSrc = src ? resolvePublicMediaUrl(src) : '';
  const showImage = Boolean(resolvedSrc) && !broken;

  return (
    <div
      className="relative size-12 shrink-0 overflow-hidden rounded-md bg-slate-200 sm:size-14"
      aria-hidden={!showImage}
    >
      {showImage ? (
        canOptimizeWithNextImage(resolvedSrc) ? (
          <Image
            src={resolvedSrc}
            alt={title}
            width={56}
            height={56}
            unoptimized={isProxiedMediaPath(resolvedSrc)}
            className="size-full object-cover"
            onError={() => setBroken(true)}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- admin: URL tempel bebas; fallback onError
          <img
            src={resolvedSrc}
            alt={title}
            width={56}
            height={56}
            className="size-full object-cover"
            onError={() => setBroken(true)}
          />
        )
      ) : (
        <span className="flex size-full items-center justify-center text-slate-400">
          <ImageIcon className="size-5" aria-hidden />
        </span>
      )}
    </div>
  );
}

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
              <th className="px-3 py-3 font-semibold">
                <span className="sr-only">Gambar</span>
              </th>
              <th className="px-3 py-3 font-semibold">Judul</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((article) => {
              const published = isNewsPublished(article);
              const publishLabel = published ? 'Jadikan draft' : 'Terbitkan';
              return (
                <tr
                  key={article.id}
                  className="border-b border-slate-100 align-middle last:border-0"
                >
                  <td className="px-3 py-3">
                    <AdminThumb
                      src={article.thumbnailUrl}
                      title={article.title}
                    />
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-navy">{article.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{article.slug}</p>
                  </td>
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
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/admin/berita/${article.id}`}
                        aria-label={`Edit ${article.title}`}
                        title="Edit"
                        className="inline-flex size-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-300 text-navy hover:border-electric hover:text-electric"
                      >
                        <Pencil className="size-4" aria-hidden />
                      </Link>
                      <button
                        type="button"
                        disabled={pending}
                        aria-label={publishLabel}
                        title={publishLabel}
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
                        className="inline-flex size-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-300 text-navy hover:border-electric hover:text-electric disabled:opacity-60"
                      >
                        {published ? (
                          <EyeOff className="size-4" aria-hidden />
                        ) : (
                          <Send className="size-4" aria-hidden />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        aria-label={`Hapus ${article.title}`}
                        title="Hapus"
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
