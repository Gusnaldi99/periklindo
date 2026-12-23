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
  const [category, setCategory] = useState(
    initial?.category ?? MEMBER_CATEGORIES[0]
  );
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [showUrlPaste, setShowUrlPaste] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploading, startUploadTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewSrc = localPreview || logoUrl;
  const showPreview = Boolean(previewSrc);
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
          const rawError = data.error ?? '';
          setUploadError(
            /R2|VITE_|bucket|kredensial/i.test(rawError)
              ? 'Gagal mengunggah logo. Coba lagi.'
              : rawError || 'Gagal mengunggah logo.'
          );
          if (response.status === 503) {
            setShowUrlPaste(true);
          }
          return;
        }

        setLogoUrl(data.url);
        setPreviewBroken(false);
        setUploadMessage('Logo berhasil diunggah.');
      } catch {
        setUploadError('Tidak dapat mengunggah logo. Coba lagi.');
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
        >
          <input type="hidden" name="logoUrl" value={logoUrl} />

          <AdminMediaPicker
            previewSrc={previewSrc}
            showPreview={showPreview}
            previewBroken={previewBroken}
            previewAlt="Pratinjau logo anggota"
            variant="logo"
            uploading={uploading}
            disabled={pending}
            accept="image/jpeg,image/png,image/webp"
            fileInputRef={fileInputRef}
            pickLabel="Pilih logo"
            changeLabel="Ganti logo"
            deleteLabel="Hapus logo"
            onSelectFile={onSelectFile}
            onClear={clearLogo}
            onPreviewError={() => setPreviewBroken(true)}
          />

          {uploadMessage ? (
            <p className="mt-2 text-xs text-emerald-700">{uploadMessage}</p>
          ) : null}

          {showUrlPaste ? (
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
              placeholder="Tempel URL logo"
              className={`${inputClass} mt-3`}
              aria-label="URL logo anggota"
            />
          ) : null}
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
