import type { MemberBrand, MemberCategory } from '@/types';

export const MEMBER_CATEGORIES: MemberCategory[] = [
  'Roda 2',
  'Roda 4',
  'Komponen & Baterai',
  'Infrastruktur',
];

export function isMemberCategory(value: unknown): value is MemberCategory {
  return (
    typeof value === 'string' &&
    MEMBER_CATEGORIES.includes(value as MemberCategory)
  );
}

/** Mock tanpa `isActive` dianggap aktif. Nonaktif eksplisit disembunyikan dari publik. */
export function isMemberActive(member: Pick<MemberBrand, 'isActive'>): boolean {
  return member.isActive !== false;
}

export function sortMembersByOrder(members: MemberBrand[]): MemberBrand[] {
  return [...members].sort((a, b) => a.order - b.order);
}

function memberTimestampMs(value: string | undefined): number {
  if (!value) return 0;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

/** Recency for admin: latest of createdAt / updatedAt. Missing timestamps sort last. */
export function getMemberRecencyMs(
  member: Pick<MemberBrand, 'createdAt' | 'updatedAt'>
): number {
  return Math.max(
    memberTimestampMs(member.createdAt),
    memberTimestampMs(member.updatedAt)
  );
}

/** Admin list: newest created or updated first; same recency falls back to `order`. */
export function sortMembersByRecency(members: MemberBrand[]): MemberBrand[] {
  return [...members].sort((a, b) => {
    const recency = getMemberRecencyMs(b) - getMemberRecencyMs(a);
    if (recency !== 0) return recency;
    return a.order - b.order;
  });
}

export function filterActiveMembers(members: MemberBrand[]): MemberBrand[] {
  return sortMembersByOrder(members.filter(isMemberActive));
}

export function getFeaturedMembers(members: MemberBrand[]): MemberBrand[] {
  return filterActiveMembers(members).filter(
    (member) => member.isFeatured === true
  );
}

export function getMembersByCategory(
  members: MemberBrand[],
  category: MemberCategory
): MemberBrand[] {
  return filterActiveMembers(members).filter(
    (member) => member.category === category
  );
}
