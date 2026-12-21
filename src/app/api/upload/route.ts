import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import {
  isR2Configured,
  uploadMemberLogoToR2,
  uploadNewsImageToR2,
  type R2UploadFolder,
} from '@/lib/r2';
import { slugifyTitle } from '@/lib/slug';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function parseFolder(value: FormDataEntryValue | null): R2UploadFolder {
  return value === 'members' ? 'members' : 'news';
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      {
        success: false,
        error:
          'Storage R2 belum dikonfigurasi. Isi VITE_R2_ACCESS_KEY_ID dan VITE_R2_SECRET_ACCESS_KEY di .env.local.',
      },
      { status: 503 }
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Body form tidak valid.' },
      { status: 400 }
    );
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { success: false, error: 'Field "file" wajib berupa berkas gambar.' },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        success: false,
        error: 'Hanya gambar JPEG, PNG, atau WebP yang diizinkan.',
      },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { success: false, error: 'Ukuran file maksimal 5MB.' },
      { status: 400 }
    );
  }

  const rawSlug = String(form.get('slug') || file.name || 'image');
  const slug = slugifyTitle(rawSlug) || 'image';
  const folder = parseFolder(form.get('folder'));
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const uploaded =
      folder === 'members'
        ? await uploadMemberLogoToR2({
            body: buffer,
            contentType: file.type,
            slug,
          })
        : await uploadNewsImageToR2({
            body: buffer,
            contentType: file.type,
            slug,
          });

    return NextResponse.json({
      success: true,
      url: uploaded.url,
      key: uploaded.key,
    });
  } catch (error) {
    const message =
      error instanceof Error && error.message === 'R2_NOT_CONFIGURED'
        ? 'Storage R2 belum dikonfigurasi.'
        : 'Gagal mengunggah ke R2. Periksa kredensial dan bucket.';

    return NextResponse.json(
      { success: false, error: message },
      { status: error instanceof Error && error.message === 'R2_NOT_CONFIGURED' ? 503 : 502 }
    );
  }
}
