'use client';

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import {
  createMemberAction,
  updateMemberAction,
  type ActionState,
} from '@/app/admin/anggota/actions';
import { MEMBER_CATEGORIES } from '@/lib/members';
import { slugifyTitle } from '@/lib/slug';
import type { MemberBrand } from '@/types';

const initialState: ActionState = { ok: false };

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

type MemberFormProps = {
  mode: 'create' | 'edit';
  initial?: MemberBrand;
};

export default function MemberForm({ mode, initial }: MemberFormProps) {
  const action = mode === 'edit' ? updateMemberAction : createMemberAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [name, setName] = useState(initial?.name ?? '');
  const [logoUrl, setLogoUrl] = useState(initial?.logoUrl ?? '');
  const [category, setCategory] = useState(initial?.category ?? MEMBER_CATEGORIES[0]);
  const [websiteUrl, setWebsiteUrl] = useState(initial?.websiteUrl ?? '');
  const [order, setOrder] = useState(
    initial?.order !== undefined ? String(initial.order) : '0'
  );
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [showUrlPaste, setShowUrlPaste] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploading, startUploadTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewSrc = localPreview || logoUrl;
  const showPreview = Boolean(previewSrc) && !previewBroken;
  const uploadSlugHint = slugifyTitle(name) || 'anggota';

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  function clearLocalPreview() {
    setLocalPreview(null);
  }

  function clearLogo() {
    clearLocalPreview();
    setLogoUrl('');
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
      body.append('folder', 'members');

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
          const r2Hint =
            response.status === 503
              ? 'Storage R2 belum siap. Anda masih bisa tempel URL logo di opsi lanjut di bawah.'
              : null;
          setUploadError(r2Hint ?? data.error ?? 'Gagal mengunggah logo.');
          if (response.status === 503) {
            setShowUrlPaste(true);
          }
          return;
        }

        setLogoUrl(data.url);
        clearLocalPreview();
        setUploadMessage('Logo berhasil diunggah.');
      } catch {
        setUploadError(
          'Tidak dapat menghubungi server unggah. Coba lagi atau tempel URL logo.'
        );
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
        <Field label="Nama" error={state.fieldErrors?.name}>
          <input
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            disabled={pending}
            className={inputClass}
          />
        </Field>

        <Field
          label="Logo"
          error={state.fieldErrors?.logoUrl || uploadError || undefined}
          hint="Pilih JPEG, PNG, atau WebP (maks. 5MB). Unggah ke R2 mengisi logo otomatis."
        >
          <input type="hidden" name="logoUrl" value={logoUrl} />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="relative flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white sm:size-32">
              {showPreview ? (
                // eslint-disable-next-line @next/next/no-img-element -- preview lokal + URL R2
                <img
                  src={previewSrc}
                  alt="Pratinjau logo anggota"
                  className="max-h-full max-w-full object-contain p-2"
                  onError={() => setPreviewBroken(true)}
                />
              ) : (
                <span className="flex size-full flex-col items-center justify-center gap-1 text-slate-400">
                  <ImagePlus className="size-7" aria-hidden />
                  <span className="text-[10px] font-medium uppercase tracking-wide">
                    Belum ada
                  </span>
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md bg-electric px-4 text-sm font-semibold text-white hover:bg-electric-hover disabled:opacity-60">
                  {uploading
                    ? 'Mengunggah…'
                    : showPreview
                      ? 'Ganti logo'
                      : 'Pilih logo'}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={pending || uploading}
                    onChange={(event) => {
                      onSelectFile(event.target.files?.[0] ?? null);
                      event.target.value = '';
                    }}
                  />
                </label>
                {showPreview || logoUrl ? (
                  <button
                    type="button"
                    disabled={pending || uploading}
                    onClick={clearLogo}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-red-200 px-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 className="size-4" aria-hidden />
                    Hapus
                  </button>
                ) : null}
              </div>
              {uploadMessage ? (
                <p className="text-xs text-emerald-700">{uploadMessage}</p>
              ) : null}
              {uploading && localPreview ? (
                <p className="text-xs text-slate-500">
                  Pratinjau lokal — menunggu unggah selesai…
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowUrlPaste((open) => !open)}
              className="text-xs font-semibold text-electric hover:underline"
            >
              {showUrlPaste
                ? 'Sembunyikan tempel URL'
                : 'Tempel URL logo (lanjutan)'}
            </button>
            {showUrlPaste ? (
              <div className="mt-2">
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(event) => {
                    clearLocalPreview();
                    setPreviewBroken(false);
                    setLogoUrl(event.target.value);
                    setUploadMessage(null);
                  }}
                  disabled={pending || uploading}
                  placeholder="https://…"
                  className={inputClass}
                  aria-label="URL logo anggota"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Hanya URL storage R2 PERIKLINDO (atau path lokal{' '}
                  <code className="text-[11px]">/assets/…</code>).
                </p>
              </div>
            ) : null}
          </div>
        </Field>

        <Field label="Kategori" error={state.fieldErrors?.category}>
          <select
            name="category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as typeof category)
            }
            required
            disabled={pending}
            className={inputClass}
          >
            {MEMBER_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="Website"
          error={state.fieldErrors?.websiteUrl}
          hint="Opsional. Harus URL lengkap jika diisi."
        >
          <input
            type="url"
            name="websiteUrl"
            value={websiteUrl}
            onChange={(event) => setWebsiteUrl(event.target.value)}
            disabled={pending}
            placeholder="https://…"
            className={inputClass}
          />
        </Field>

        <Field label="Urutan" error={state.fieldErrors?.order}>
          <input
            type="number"
            name="order"
            value={order}
            onChange={(event) => setOrder(event.target.value)}
            required
            disabled={pending}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
        <label className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={initial?.isActive !== false}
            disabled={pending}
            className="size-4 accent-electric"
          />
          Tampilkan di publik
        </label>
        <label className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={initial?.isFeatured === true}
            disabled={pending}
            className="size-4 accent-electric"
          />
          Featured
        </label>
      </div>

      {mode === 'edit' && initial ? (
        <details className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3">
          <summary className="cursor-pointer text-xs font-semibold text-slate-500">
            Lanjutan: ID dokumen
          </summary>
          <p className="mt-2 break-all font-mono text-xs text-slate-600">
            {initial.id}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            ID dibuat otomatis saat create dan tidak diubah dari form ini.
          </p>
        </details>
      ) : null}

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
              : 'Simpan anggota'}
        </button>
      </div>
    </form>
  );
}

const inputClass =
  'min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-electric disabled:opacity-60';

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
