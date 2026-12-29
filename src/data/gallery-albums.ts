import galleryArchiveManifest from '@/data/gallery-archive-manifest.json';
import galleryManifest from '@/data/gallery-manifest.json';
import type { GalleryAlbumSummary, GalleryPhoto } from '@/types';

const manifest = galleryManifest as Record<string, GalleryPhoto[]>;

const LOCAL_ALBUM_SLUGS = [
  'audiensi-menteri-perindustrian',
  'pelantikan-pengurus-2026-2031',
  'pevs-2026',
] as const;

export const galleryAlbumSummaries: GalleryAlbumSummary[] =
  galleryArchiveManifest as GalleryAlbumSummary[];

export const localGalleryPhotosBySlug: Record<string, GalleryPhoto[]> =
  Object.fromEntries(
    LOCAL_ALBUM_SLUGS.map((slug) => [slug, manifest[slug] ?? []])
  );
