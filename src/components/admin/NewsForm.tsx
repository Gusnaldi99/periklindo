'use client';

import { useActionState, useMemo, useState } from 'react';
import {
  createNewsAction,
  updateNewsAction,
  type ActionState,
} from '@/app/admin/berita/actions';
import { NEWS_CATEGORIES } from '@/lib/news';
import { slugifyTitle } from '@/lib/slug';
import type { NewsPost } from '@/types';

const initialState: ActionState = { ok: false };

type NewsFormProps = {
  mode: 'create' | 'edit';
  initial?: NewsPost;
};

function toDateInputValue(iso: string | undefined): string {
  if (!iso) {
    return new Date().toISOString().slice(0, 10);
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

export default function NewsForm({ mode, initial }: NewsFormProps) {
  const action = mode === 'edit' ? updateNewsAction : createNewsAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [content, setContent] = useState(initial?.content ?? '');

  const previewBlocks = useMemo(
    () =>
      content
        .split('\n\n')
        .map((block) => block.trim())
        .filter(Boolean)
        .slice(0, 4),
    [content]
  );

  return (
    <form action={formAction} className="space-y-6">
      {mode === 'edit' && initial ? (
        <input type="hidden" name="id" value={initial.id} />
      ) : null}

      {state.error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <Field
          label="Judul"
          error={state.fieldErrors?.title}
          className="md:col-span-2"
        >
          <input
            name="title"
            value={title}
            onChange={(event) => {
              const next = event.target.value;
              setTitle(next);
              if (!slugTouched) {
                setSlug(slugifyTitle(next));
              }
            }}
            required
            disabled={pending}
            className={inputClass}
          />
        </Field>

        <Field label="Slug" error={state.fieldErrors?.slug}>
          <input
            name="slug"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
            required
            disabled={pending}
            className={inputClass}
          />
        </Field>

        <Field label="Kategori" error={state.fieldErrors?.category}>
          <select
            name="category"
            defaultValue={initial?.category ?? NEWS_CATEGORIES[0]}
            required
            disabled={pending}
            className={inputClass}
          >
            {NEWS_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Penulis" error={state.fieldErrors?.author}>
          <input
            name="author"
            defaultValue={initial?.author ?? 'Sekretariat PERIKLINDO'}
            required
            disabled={pending}
            className={inputClass}
          />
        </Field>

        <Field label="Tanggal terbit" error={state.fieldErrors?.publishedAt}>
          <input
            type="date"
            name="publishedAt"
            defaultValue={toDateInputValue(initial?.publishedAt)}
            required
            disabled={pending}
            className={inputClass}
          />
        </Field>

        <Field
          label="URL thumbnail"
          error={state.fieldErrors?.thumbnailUrl}
          className="md:col-span-2"
          hint="Unggah file ke storage aktif setelah C03 (route /api/upload). Untuk sekarang isi URL gambar yang valid."
        >
          <input
            name="thumbnailUrl"
            type="url"
            defaultValue={initial?.thumbnailUrl ?? ''}
            required
            disabled={pending}
            placeholder="https://…"
            className={inputClass}
          />
        </Field>

        <Field
          label="Ringkasan (excerpt)"
          error={state.fieldErrors?.excerpt}
          className="md:col-span-2"
        >
          <textarea
            name="excerpt"
            defaultValue={initial?.excerpt ?? ''}
            required
            rows={3}
            disabled={pending}
            className={textareaClass}
          />
        </Field>

        <Field
          label="Konten"
          error={state.fieldErrors?.content}
          className="md:col-span-2"
          hint="Pisahkan paragraf dengan baris kosong (\n\n). Kutipan: mulai blok dengan >."
        >
          <textarea
            name="content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            required
            rows={12}
            disabled={pending}
            className={textareaClass}
          />
        </Field>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Field label="Nama sumber (opsional)" error={state.fieldErrors?.sourceName}>
          <input
            name="sourceName"
            defaultValue={initial?.sourceName ?? ''}
            disabled={pending}
            className={inputClass}
          />
        </Field>

        <Field
          label="URL eksternal (opsional)"
          error={state.fieldErrors?.externalUrl}
        >
          <input
            name="externalUrl"
            type="url"
            defaultValue={initial?.externalUrl ?? ''}
            disabled={pending}
            placeholder="https://…"
            className={inputClass}
          />
        </Field>

        <Field label="Tipe media" error={state.fieldErrors?.mediaType}>
          <select
            name="mediaType"
            defaultValue={initial?.mediaType ?? ''}
            disabled={pending}
            className={inputClass}
          >
            <option value="">Tidak ditentukan</option>
            <option value="article">Artikel</option>
            <option value="video">Video</option>
          </select>
        </Field>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:gap-6">
        <label className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy">
          <input
            type="checkbox"
            name="isPublished"
            defaultChecked={initial?.isPublished !== false}
            disabled={pending}
            className="size-4 accent-electric"
          />
          Terbitkan
        </label>
        <label className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={initial?.isFeatured === true}
            disabled={pending}
            className="size-4 accent-electric"
          />
          Featured (maks. satu artikel)
        </label>
      </div>

      {previewBlocks.length > 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
            Pratinjau konten (internal)
          </p>
          <div className="space-y-3 text-sm text-slate-700">
            {previewBlocks.map((block, index) =>
              block.startsWith('>') ? (
                <blockquote
                  key={index}
                  className="border-l-2 border-electric/40 pl-3 italic text-navy"
                >
                  {block.replace(/^>\s?/, '')}
                </blockquote>
              ) : (
                <p key={index}>{block}</p>
              )
            )}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric px-5 text-sm font-bold text-white hover:bg-electric-hover disabled:opacity-60"
        >
          {pending
            ? 'Menyimpan…'
            : mode === 'edit'
              ? 'Simpan perubahan'
              : 'Simpan artikel'}
        </button>
      </div>
    </form>
  );
}

const inputClass =
  'min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-electric disabled:opacity-60';

const textareaClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-800 outline-none focus:border-electric disabled:opacity-60';

function Field({
  label,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold text-navy">{label}</label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
      {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
