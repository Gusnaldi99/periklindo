'use client';

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import AdminMediaPicker from '@/components/admin/AdminMediaPicker';
import {
  createNewsAction,
  updateNewsAction,
  type ActionState,
} from '@/app/admin/berita/actions';
import { slugifyTitle } from '@/lib/slug';
import type { NewsPost } from '@/types';

const initialState: ActionState = { ok: false };

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

type NewsFormProps = {
  mode: 'create' | 'edit';
  initial?: NewsPost;
};

export default function NewsForm({ mode, initial }: NewsFormProps) {
  const action = mode === 'edit' ? updateNewsAction : createNewsAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(
    initial?.content ?? initial?.excerpt ?? ''
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnailUrl ?? '');
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [showUrlPaste, setShowUrlPaste] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploading, startUploadTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewSrc = localPreview || thumbnailUrl;
  const showPreview = Boolean(previewSrc);
  const uploadSlugHint = slugifyTitle(title) || 'artikel';

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  function clearLocalPreview() {
    // Revoke ditangani cleanup useEffect saat localPreview berubah / unmount.
    setLocalPreview(null);
  }

  function clearCover() {
    clearLocalPreview();
    setThumbnailUrl('');
    setPreviewBroken(false);
    setUploadError(null);
    setUploadMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function onSelectFile(file: File | null) {
    if (!file) return;
    setUploadError(null);
    setUploadMessage(null);
    setPreviewBroken(false);

    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError('Hanya gambar JPEG, PNG, atau WebP yang diizinkan.');
      return;
    }
    if (file.size <= 0 || file.size > MAX_BYTES) {
      setUploadError('Ukuran file maksimal 5MB.');
      return;
    }

    clearLocalPreview();
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);

    startUploadTransition(async () => {
      const body = new FormData();
      body.append('file', file);
      body.append('slug', uploadSlugHint || file.name);

      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body,
        });
        const data = (await response.json()) as {
          success?: boolean;
          url?: string;
          error?: string;
        };

        if (!response.ok || !data.success || !data.url) {
          const rawError = data.error ?? '';
          setUploadError(
            /R2|VITE_|bucket|kredensial/i.test(rawError)
              ? 'Gagal mengunggah foto. Coba lagi.'
              : rawError || 'Gagal mengunggah foto.'
          );
          if (response.status === 503) {
            setShowUrlPaste(true);
          }
          return;
        }

        setThumbnailUrl(data.url);
        setPreviewBroken(false);
        setUploadMessage('Foto berhasil diunggah.');
      } catch {
        setUploadError('Tidak dapat mengunggah foto. Coba lagi.');
        setShowUrlPaste(true);
      }
    });
  }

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

      <div className="space-y-5">
        <Field label="Judul" error={state.fieldErrors?.title}>
          <input
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            disabled={pending}
            className={inputClass}
          />
        </Field>

        <Field
          label="Deskripsi"
          error={state.fieldErrors?.description || state.fieldErrors?.content}
        >
          <textarea
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            rows={12}
            disabled={pending}
            className={textareaClass}
          />
        </Field>

        <Field
          label="Foto"
          error={state.fieldErrors?.thumbnailUrl || uploadError || undefined}
        >
          <input type="hidden" name="thumbnailUrl" value={thumbnailUrl} />

          <AdminMediaPicker
            previewSrc={previewSrc}
            showPreview={showPreview}
            previewBroken={previewBroken}
            previewAlt="Pratinjau foto berita"
            variant="photo"
            uploading={uploading}
            disabled={pending}
            accept="image/jpeg,image/png,image/webp"
            fileInputRef={fileInputRef}
            pickLabel="Pilih foto"
            changeLabel="Ganti foto"
            deleteLabel="Hapus foto"
            onSelectFile={onSelectFile}
            onClear={clearCover}
            onPreviewError={() => setPreviewBroken(true)}
          />

          {uploadMessage ? (
            <p className="mt-2 text-xs text-emerald-700">{uploadMessage}</p>
          ) : null}

          {showUrlPaste ? (
            <input
              type="url"
              value={thumbnailUrl}
              onChange={(event) => {
                clearLocalPreview();
                setPreviewBroken(false);
                setThumbnailUrl(event.target.value);
                setUploadMessage(null);
              }}
              disabled={pending || uploading}
              placeholder="Tempel URL foto"
              className={`${inputClass} mt-3`}
              aria-label="URL foto berita"
            />
          ) : null}
        </Field>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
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
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pending || uploading}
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
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold text-navy">{label}</label>
      {children}
      {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
