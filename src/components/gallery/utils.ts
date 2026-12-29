import { isProxiedMediaPath, resolvePublicMediaUrl } from '@/lib/media-url';
import type { GallerySubGroup } from '@/types';

export function resolveGalleryImageSrc(src: string): string {
  return resolvePublicMediaUrl(src);
}

export function isRemoteGalleryImage(src: string): boolean {
  return (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    isProxiedMediaPath(src)
  );
}

export function formatSubGroupRange(subGroups: GallerySubGroup[]): string {
  if (subGroups.length === 0) return '';
  if (subGroups.length === 1) return subGroups[0].label;
  return `${subGroups[0].label} – ${subGroups[subGroups.length - 1].label}`;
}
