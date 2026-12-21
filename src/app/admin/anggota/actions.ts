'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdminSession } from '@/lib/admin-auth';
import {
  MEMBER_LOGO_HOST_ERROR_MESSAGE,
  isAcceptableMemberLogoUrl,
} from '@/lib/media-url';
import { isMemberCategory } from '@/lib/members';
import {
  MEMBERS_CACHE_TAG,
  createMemberBrand,
  deleteMemberBrand,
  getAdminMemberById,
  updateMemberBrand,
  type MemberBrandInput,
} from '@/lib/member-service';
import type { MemberCategory } from '@/types';

export type ActionState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

function invalidateMemberCaches() {
  updateTag(MEMBERS_CACHE_TAG);
  revalidatePath('/');
}

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * C10: form hanya Nama + Logo + Kategori.
 * id / order / isActive / isFeatured / websiteUrl diisi atau dipertahankan di service.
 */
function parseMemberInput(formData: FormData): {
  input?: MemberBrandInput;
  fieldErrors?: Record<string, string>;
} {
  const name = readString(formData, 'name');
  const logoUrl = readString(formData, 'logoUrl');
  const categoryRaw = readString(formData, 'category');

  const fieldErrors: Record<string, string> = {};

  if (!name) fieldErrors.name = 'Nama wajib diisi.';

  if (!logoUrl) {
    fieldErrors.logoUrl = 'Logo wajib diisi (unggah file atau tempel URL).';
  } else if (!isAcceptableMemberLogoUrl(logoUrl)) {
    fieldErrors.logoUrl = MEMBER_LOGO_HOST_ERROR_MESSAGE;
  }

  let category: MemberCategory | undefined;
  if (!categoryRaw) {
    fieldErrors.category = 'Kategori wajib dipilih.';
  } else if (!isMemberCategory(categoryRaw)) {
    fieldErrors.category = 'Kategori tidak valid.';
  } else {
    category = categoryRaw;
  }

  if (Object.keys(fieldErrors).length > 0 || category === undefined) {
    return { fieldErrors };
  }

  return {
    input: {
      name,
      logoUrl,
      category,
    },
  };
}

export async function createMemberAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession();

  const parsed = parseMemberInput(formData);
  if (!parsed.input) {
    return {
      ok: false,
      error: 'Periksa kembali isian formulir.',
      fieldErrors: parsed.fieldErrors,
    };
  }

  const result = await createMemberBrand(parsed.input);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  invalidateMemberCaches();
  redirect('/admin/anggota');
}

export async function updateMemberAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession();

  const id = readString(formData, 'id');
  if (!id) {
    return { ok: false, error: 'ID anggota tidak ditemukan.' };
  }

  const existing = await getAdminMemberById(id);
  if (!existing) {
    return { ok: false, error: 'Anggota tidak ditemukan.' };
  }

  const parsed = parseMemberInput(formData);
  if (!parsed.input) {
    return {
      ok: false,
      error: 'Periksa kembali isian formulir.',
      fieldErrors: parsed.fieldErrors,
    };
  }

  const result = await updateMemberBrand(id, parsed.input);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  invalidateMemberCaches();
  redirect('/admin/anggota');
}

export async function deleteMemberAction(
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession();

  const id = readString(formData, 'id');
  if (!id) {
    return { ok: false, error: 'ID anggota tidak ditemukan.' };
  }

  const result = await deleteMemberBrand(id);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  invalidateMemberCaches();
  return { ok: true };
}
