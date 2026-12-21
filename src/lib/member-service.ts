import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';
import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from 'firebase/firestore/lite';
import { memberBrands } from '@/data/mock-data';
import { FieldValue } from 'firebase-admin/firestore';
import {
  getAdminFirestore,
  isFirebaseAdminConfigured,
} from '@/lib/firebase-admin';
import { getFirebaseApp, isFirebaseConfigured } from '@/lib/firebase';
import {
  filterActiveMembers,
  getFeaturedMembers as pickFeaturedMembers,
  getMembersByCategory as pickMembersByCategory,
  isMemberCategory,
  sortMembersByOrder,
} from '@/lib/members';
import { slugifyTitle } from '@/lib/slug';
import type { MemberBrand, MemberCategory } from '@/types';

/** Tag invalidasi untuk C08/C09 — `updateTag('members')` / `revalidatePath('/')`. */
export const MEMBERS_CACHE_TAG = 'members';

/**
 * Koleksi Firestore anggota industri (C09).
 * Document id = `id` merek stabil (bukan slug URL).
 */
export const MEMBERS_COLLECTION = 'member_brands';

type FirestoreRecord = Record<string, unknown>;

export type MemberBrandInput = {
  name: string;
  logoUrl: string;
  category: MemberCategory;
  websiteUrl?: string;
  order: number;
  isActive: boolean;
  isFeatured: boolean;
};

export type AdminMemberListResult = {
  members: MemberBrand[];
  source: 'firestore' | 'unavailable';
  message?: string;
};

export type MemberMutationResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

function asNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function asDateString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }

  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    const date = (value as { toDate: () => Date }).toDate();
    if (date instanceof Date && !Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }

  return undefined;
}

function asOrder(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function mapFirestoreMember(
  id: string,
  data: FirestoreRecord
): MemberBrand | null {
  const name = asNonEmptyString(data.name);
  const logoUrl = asNonEmptyString(data.logoUrl);
  const category = isMemberCategory(data.category) ? data.category : undefined;
  const order = asOrder(data.order);

  if (!name || !logoUrl || !category || order === undefined) {
    return null;
  }

  return {
    id,
    name,
    logoUrl,
    category,
    websiteUrl: asNonEmptyString(data.websiteUrl),
    isFeatured: data.isFeatured === true,
    order,
    isActive: data.isActive !== false,
    updatedAt: asDateString(data.updatedAt),
  };
}

function getMockActiveMembers(): MemberBrand[] {
  return filterActiveMembers(memberBrands);
}

/**
 * Baca publik untuk `'use cache'` lewat client SDK saja.
 * Jangan pakai Firebase Admin di sini — sama seperti news-service.
 */
async function fetchMembersFromFirestore(): Promise<MemberBrand[] | null> {
  if (!isFirebaseConfigured()) return null;

  const app = getFirebaseApp();
  if (!app) return null;

  try {
    // Query harus cocok rules publik (`isActive == true`), sama seperti berita.
    const snapshot = await getDocs(
      query(
        collection(getFirestore(app), MEMBERS_COLLECTION),
        where('isActive', '==', true)
      )
    );

    const members = snapshot.docs
      .map((docSnap) =>
        mapFirestoreMember(docSnap.id, docSnap.data() as FirestoreRecord)
      )
      .filter((member): member is MemberBrand => member !== null);

    if (members.length === 0) return null;
    return filterActiveMembers(members);
  } catch {
    return null;
  }
}

async function loadActiveMembers(): Promise<MemberBrand[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag(MEMBERS_CACHE_TAG);

  const remoteMembers = await fetchMembersFromFirestore();
  return remoteMembers ?? getMockActiveMembers();
}

/** Anggota aktif, sorted by `order` ascending. Fallback mock jika Firestore kosong/error. */
export async function getActiveMembers(): Promise<MemberBrand[]> {
  return loadActiveMembers();
}

export async function getFeaturedMembers(): Promise<MemberBrand[]> {
  const members = await loadActiveMembers();
  return pickFeaturedMembers(members);
}

export async function getMembersByCategory(
  category: MemberCategory
): Promise<MemberBrand[]> {
  const members = await loadActiveMembers();
  return pickMembersByCategory(members, category);
}

function requireAdminFirestore() {
  if (!isFirebaseConfigured() && !isFirebaseAdminConfigured()) {
    return {
      ok: false as const,
      error:
        'Firebase belum dikonfigurasi. Sambungkan project di C03 sebelum menulis anggota.',
    };
  }

  const db = getAdminFirestore();
  if (!db) {
    return {
      ok: false as const,
      error:
        'Firebase Admin belum siap. Pastikan GOOGLE_APPLICATION_CREDENTIALS / .firebase-adc.json tersedia.',
    };
  }

  return { ok: true as const, db };
}

/** Admin Firestore hanya setelah request nyata — hindari prerender. */
async function requireRequestTimeAdminFirestore() {
  await connection();
  return requireAdminFirestore();
}

function toFirestorePayload(input: MemberBrandInput): FirestoreRecord {
  const payload: FirestoreRecord = {
    name: input.name.trim(),
    logoUrl: input.logoUrl.trim(),
    category: input.category,
    order: input.order,
    isFeatured: input.isFeatured === true,
    isActive: input.isActive !== false,
    updatedAt: new Date().toISOString(),
  };

  const website = input.websiteUrl?.trim();
  if (website) {
    payload.websiteUrl = website;
  }

  return payload;
}

async function fetchAllMembersFromFirestore(): Promise<MemberBrand[] | null> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return null;

  try {
    const snapshot = await gate.db.collection(MEMBERS_COLLECTION).get();
    const members = snapshot.docs
      .map((docSnap) =>
        mapFirestoreMember(docSnap.id, docSnap.data() as FirestoreRecord)
      )
      .filter((member): member is MemberBrand => member !== null);

    return sortMembersByOrder(members);
  } catch {
    return null;
  }
}

/** Daftar admin termasuk non-aktif. Tidak memakai cache publik / mock. */
export async function listAdminMembers(): Promise<AdminMemberListResult> {
  if (!isFirebaseConfigured() && !isFirebaseAdminConfigured()) {
    return {
      members: [],
      source: 'unavailable',
      message:
        'Firebase belum terhubung. Halaman publik tetap memakai data mock. Daftar admin kosong sampai koleksi anggota siap (C09).',
    };
  }

  const members = await fetchAllMembersFromFirestore();
  if (!members) {
    return {
      members: [],
      source: 'unavailable',
      message:
        'Gagal membaca koleksi anggota dari Firestore. Periksa Admin credentials dan rules (C09).',
    };
  }

  return { members, source: 'firestore' };
}

export async function getAdminMemberById(
  id: string
): Promise<MemberBrand | null> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return null;

  try {
    const snap = await gate.db.collection(MEMBERS_COLLECTION).doc(id).get();
    if (!snap.exists) return null;
    return mapFirestoreMember(snap.id, snap.data() as FirestoreRecord);
  } catch {
    return null;
  }
}

/** id dokumen stabil dari nama; tambah suffix unik bila bentrok. */
async function resolveUniqueMemberId(
  name: string
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const base = slugifyTitle(name) || 'anggota';
  const members = await fetchAllMembersFromFirestore();
  if (!members) {
    return {
      ok: false,
      error:
        'Tidak dapat memverifikasi keunikan id. Periksa koneksi Firestore / rules (C09).',
    };
  }

  const taken = new Set(members.map((member) => member.id));
  if (!taken.has(base)) {
    return { ok: true, id: base };
  }

  for (let n = 2; n <= 50; n += 1) {
    const candidate = `${base}-${n}`;
    if (!taken.has(candidate)) {
      return { ok: true, id: candidate };
    }
  }

  return {
    ok: false,
    error: `Tidak menemukan id unik untuk "${base}". Ubah nama sedikit.`,
  };
}

export async function createMemberBrand(
  input: MemberBrandInput
): Promise<MemberMutationResult> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return gate;

  const unique = await resolveUniqueMemberId(input.name);
  if (!unique.ok) return unique;

  const payload = toFirestorePayload(input);

  try {
    await gate.db.collection(MEMBERS_COLLECTION).doc(unique.id).set(payload);
    return { ok: true, id: unique.id };
  } catch (error) {
    const permissionDenied =
      error instanceof Error &&
      /permission|insufficient|PERMISSION_DENIED/i.test(error.message);

    return {
      ok: false,
      error: permissionDenied
        ? 'Firestore menolak tulis ke koleksi anggota. Deploy rules di C09 terlebih dahulu.'
        : 'Gagal menyimpan anggota. Pastikan Firebase Admin credentials valid dan rules koleksi siap (C09).',
    };
  }
}

export async function updateMemberBrand(
  id: string,
  input: MemberBrandInput
): Promise<MemberMutationResult> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return gate;

  const existing = await getAdminMemberById(id);
  if (!existing) {
    return { ok: false, error: 'Anggota tidak ditemukan.' };
  }

  const payload = toFirestorePayload(input);
  if (!input.websiteUrl?.trim()) {
    payload.websiteUrl = FieldValue.delete();
  }

  try {
    await gate.db.collection(MEMBERS_COLLECTION).doc(id).set(payload, {
      merge: true,
    });
    return { ok: true, id };
  } catch (error) {
    const permissionDenied =
      error instanceof Error &&
      /permission|insufficient|PERMISSION_DENIED/i.test(error.message);

    return {
      ok: false,
      error: permissionDenied
        ? 'Firestore menolak memperbarui anggota. Deploy rules di C09 terlebih dahulu.'
        : 'Gagal memperbarui anggota. Pastikan Firebase Admin credentials valid (C09).',
    };
  }
}

export async function deleteMemberBrand(
  id: string
): Promise<MemberMutationResult> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return gate;

  const existing = await getAdminMemberById(id);
  if (!existing) {
    return { ok: false, error: 'Anggota tidak ditemukan.' };
  }

  try {
    await gate.db.collection(MEMBERS_COLLECTION).doc(id).delete();
    return { ok: true, id };
  } catch (error) {
    const permissionDenied =
      error instanceof Error &&
      /permission|insufficient|PERMISSION_DENIED/i.test(error.message);

    return {
      ok: false,
      error: permissionDenied
        ? 'Firestore menolak menghapus anggota. Deploy rules di C09 terlebih dahulu.'
        : 'Gagal menghapus anggota. Pastikan Firebase Admin credentials valid (C09).',
    };
  }
}

export async function setMemberBrandActive(
  id: string,
  isActive: boolean
): Promise<MemberMutationResult> {
  const gate = await requireRequestTimeAdminFirestore();
  if (!gate.ok) return gate;

  const existing = await getAdminMemberById(id);
  if (!existing) {
    return { ok: false, error: 'Anggota tidak ditemukan.' };
  }

  try {
    await gate.db.collection(MEMBERS_COLLECTION).doc(id).update({
      isActive,
      updatedAt: new Date().toISOString(),
    });
    return { ok: true, id };
  } catch (error) {
    const permissionDenied =
      error instanceof Error &&
      /permission|insufficient|PERMISSION_DENIED/i.test(error.message);

    return {
      ok: false,
      error: permissionDenied
        ? 'Firestore menolak mengubah status. Deploy rules di C09 terlebih dahulu.'
        : 'Gagal mengubah status tampil. Periksa Firebase Admin (C09).',
    };
  }
}
