'use client';

import Image from 'next/image';
import { ImagePlus, LoaderCircle, Pencil, Trash2 } from 'lucide-react';
import {
  canOptimizeWithNextImage,
  isProxiedMediaPath,
  resolvePublicMediaUrl,
} from '@/lib/media-url';
import { cn } from '@/lib/utils';

type AdminMediaPickerProps = {
  previewSrc: string;
  showPreview: boolean;
  previewBroken?: boolean;
  previewAlt: string;
  variant: 'photo' | 'logo';
  uploading: boolean;
  disabled: boolean;
  accept: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  pickLabel: string;
  changeLabel: string;
  deleteLabel: string;
  onSelectFile: (file: File | null) => void;
  onClear: () => void;
  onPreviewError: () => void;
};

const iconButtonClass =
  'inline-flex size-11 items-center justify-center rounded-full bg-white text-navy shadow-sm ring-1 ring-black/10 hover:bg-slate-50 disabled:opacity-60';

export default function AdminMediaPicker({
  previewSrc,
  showPreview,
  previewBroken = false,
  previewAlt,
  variant,
  uploading,
  disabled,
  accept,
  fileInputRef,
  pickLabel,
  changeLabel,
  deleteLabel,
  onSelectFile,
  onClear,
  onPreviewError,
}: AdminMediaPickerProps) {
  const resolvedPreviewSrc = resolvePublicMediaUrl(previewSrc);
  const frameClass =
    variant === 'photo'
      ? 'aspect-[16/9] w-full max-w-md'
      : 'size-32 sm:size-36';

  function openPicker() {
    if (disabled || uploading) return;
    fileInputRef.current?.click();
  }

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        disabled={disabled || uploading}
        onChange={(event) => {
          onSelectFile(event.target.files?.[0] ?? null);
          event.target.value = '';
        }}
      />

      {showPreview ? (
        <div
          className={cn(
            'relative overflow-hidden rounded-xl border border-slate-200 bg-white',
            frameClass
          )}
        >
          {previewBroken ? (
            <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-slate-50 px-4 text-center text-slate-500">
              <ImagePlus className="size-6" aria-hidden />
              <span className="text-xs font-medium">
                Pratinjau tidak dapat dimuat
              </span>
            </div>
          ) : canOptimizeWithNextImage(resolvedPreviewSrc) ? (
            <Image
              src={resolvedPreviewSrc}
              alt={previewAlt}
              fill
              unoptimized={isProxiedMediaPath(resolvedPreviewSrc)}
              sizes={variant === 'photo' ? '(max-width: 640px) 100vw, 448px' : '144px'}
              className={cn(
                variant === 'photo' ? 'object-cover' : 'object-contain p-3'
              )}
              onError={onPreviewError}
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element -- preview lokal (blob:) atau host eksternal */
            <img
              src={resolvedPreviewSrc}
              alt={previewAlt}
              className={cn(
                'size-full',
                variant === 'photo' ? 'object-cover' : 'object-contain p-3'
              )}
              onError={onPreviewError}
            />
          )}

          {uploading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-navy/45">
              <LoaderCircle
                className="size-6 animate-spin text-white"
                aria-hidden
              />
              <span className="sr-only">Mengunggah…</span>
            </div>
          ) : variant === 'photo' ? (
            <div className="absolute right-2 top-2 flex gap-1.5">
              <button
                type="button"
                disabled={disabled}
                onClick={openPicker}
                aria-label={changeLabel}
                title={changeLabel}
                className={iconButtonClass}
              >
                <Pencil className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={onClear}
                aria-label={deleteLabel}
                title={deleteLabel}
                className={cn(iconButtonClass, 'text-red-600 hover:bg-red-50')}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={openPicker}
          className={cn(
            'flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-electric hover:bg-white hover:text-electric disabled:opacity-60',
            frameClass
          )}
        >
          {uploading ? (
            <LoaderCircle className="size-6 animate-spin" aria-hidden />
          ) : (
            <ImagePlus className="size-7" aria-hidden />
          )}
          <span className="text-xs font-semibold">
            {uploading ? 'Mengunggah…' : pickLabel}
          </span>
        </button>
      )}

      {showPreview && variant === 'logo' && !uploading ? (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={openPicker}
            aria-label={changeLabel}
            title={changeLabel}
            className={iconButtonClass}
          >
            <Pencil className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onClear}
            aria-label={deleteLabel}
            title={deleteLabel}
            className={cn(iconButtonClass, 'text-red-600 hover:bg-red-50')}
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
    </div>
  );
}
