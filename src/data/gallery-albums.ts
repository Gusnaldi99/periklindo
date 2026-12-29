import galleryArchiveManifest from '@/data/gallery-archive-manifest.json';
import galleryManifest from '@/data/gallery-manifest.json';
import type {
  GalleryAlbum,
  GalleryAlbumSummary,
  GalleryPhoto,
  GallerySubGroup,
} from '@/types';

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

function getAlbumPhotos(slug: string): GalleryPhoto[] {
  return localGalleryPhotosBySlug[slug] ?? [];
}

function buildSubGroups(photos: GalleryPhoto[], labels: readonly string[]): GallerySubGroup[] {
  return labels.map((label) => ({
    id: label.toLowerCase().replace(/\s+/g, '-'),
    label,
    count: photos.filter((photo) => photo.subGroup === label).length,
  }));
}

const audiensiPhotos = getAlbumPhotos('audiensi-menteri-perindustrian');
const pelantikanPhotos = getAlbumPhotos('pelantikan-pengurus-2026-2031');
const pevsPhotos = getAlbumPhotos('pevs-2026');

/**
 * Dipertahankan sementara untuk kompatibilitas halaman `/galeri` sebelum CR06.
 */
export const galleryAlbums: GalleryAlbum[] = [
  {
    id: 'album-audiensi-menteri-perindustrian',
    slug: 'audiensi-menteri-perindustrian',
    title: 'Audiensi Menteri Perindustrian Bersama 3 Asosiasi',
    category: 'Audiensi Pemerintah',
    description:
      'Dokumentasi audiensi PERIKLINDO bersama dua asosiasi industri terkait dengan Menteri Perindustrian Republik Indonesia dalam rangka pembahasan pengembangan ekosistem kendaraan listrik nasional.',
    dateLabel: '2026',
    coverImageUrl: '/assets/gallery/audiensi-menteri-perindustrian/002.webp',
    photos: audiensiPhotos,
  },
  {
    id: 'album-pelantikan-pengurus-2026-2031',
    slug: 'pelantikan-pengurus-2026-2031',
    title: 'Pelantikan Pengurus PERIKLINDO 2026–2031',
    category: 'Rapat Organisasi',
    description:
      'Dokumentasi resmi kegiatan pelantikan jajaran pengurus Perkumpulan Industri Kendaraan Listrik Indonesia (PERIKLINDO) untuk masa bakti periode 2026–2031.',
    dateLabel: 'Periode 2026–2031',
    coverImageUrl: '/assets/gallery/pelantikan-pengurus-2026-2031/001.webp',
    photos: pelantikanPhotos,
  },
  {
    id: 'album-pevs-2026',
    slug: 'pevs-2026',
    title: 'PEVS 2026 (PERIKLINDO Electric Vehicle Show)',
    category: 'PEVS (Pameran)',
    description:
      'Dokumentasi lengkap rangkaian penyelenggaraan pameran kendaraan listrik PERIKLINDO Electric Vehicle Show (PEVS) 2026 selama empat hari pelaksanaan di JIExpo Kemayoran, Jakarta.',
    dateLabel: '2026',
    location: 'JIExpo Kemayoran, Jakarta',
    coverImageUrl: '/assets/gallery/pevs-2026/day-1/001.webp',
    subGroups: buildSubGroups(pevsPhotos, ['Day 1', 'Day 2', 'Day 3', 'Day 4']),
    photos: pevsPhotos,
  },
];
