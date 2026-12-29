import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const LOCAL_MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'data', 'gallery-manifest.json');
const R2_INDEX_PATH = path.join(ROOT_DIR, 'scripts', '.r2-gallery-index.json');
const PUBLIC_GALLERY_DATA_DIR = path.join(ROOT_DIR, 'public', 'data', 'gallery');
const ARCHIVE_MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'data', 'gallery-archive-manifest.json');

const EXPECTED_TOTAL_ALBUMS = 46;
const EXPECTED_LOCAL_PHOTOS = 422;
const EXPECTED_R2_PHOTOS = 3475;
const EXPECTED_TOTAL_PHOTOS = EXPECTED_LOCAL_PHOTOS + EXPECTED_R2_PHOTOS;
const MAX_ARCHIVE_MANIFEST_BYTES = 50 * 1024;

const LOCAL_ALBUM_DEFS = [
  {
    id: 'album-audiensi-menteri-perindustrian',
    slug: 'audiensi-menteri-perindustrian',
    title: 'Audiensi Menteri Perindustrian Bersama 3 Asosiasi',
    category: 'Audiensi Pemerintah',
    year: 2026,
    description:
      'Dokumentasi audiensi PERIKLINDO bersama dua asosiasi industri terkait dengan Menteri Perindustrian Republik Indonesia dalam rangka pembahasan pengembangan ekosistem kendaraan listrik nasional.',
    dateLabel: '2026',
    coverImageUrl: '/assets/gallery/audiensi-menteri-perindustrian/002.webp',
  },
  {
    id: 'album-pelantikan-pengurus-2026-2031',
    slug: 'pelantikan-pengurus-2026-2031',
    title: 'Pelantikan Pengurus PERIKLINDO 2026–2031',
    category: 'Rapat Organisasi',
    year: 2026,
    description:
      'Dokumentasi resmi kegiatan pelantikan jajaran pengurus Perkumpulan Industri Kendaraan Listrik Indonesia (PERIKLINDO) untuk masa bakti periode 2026–2031.',
    dateLabel: 'Periode 2026–2031',
    coverImageUrl: '/assets/gallery/pelantikan-pengurus-2026-2031/001.webp',
  },
  {
    id: 'album-pevs-2026',
    slug: 'pevs-2026',
    title: 'PEVS 2026 (PERIKLINDO Electric Vehicle Show)',
    category: 'PEVS (Pameran)',
    year: 2026,
    description:
      'Dokumentasi lengkap rangkaian penyelenggaraan pameran kendaraan listrik PERIKLINDO Electric Vehicle Show (PEVS) 2026 selama empat hari pelaksanaan di JIExpo Kemayoran, Jakarta.',
    dateLabel: '2026',
    location: 'JIExpo Kemayoran, Jakarta',
    coverImageUrl: '/assets/gallery/pevs-2026/day-1/001.webp',
    subGroupLabels: ['Day 1', 'Day 2', 'Day 3', 'Day 4'],
  },
];

const YEAR_ORDER = [2026, 2025, 2024, 2023, 2022, 2021];

const R2_2026_PREFERRED_ORDER = [
  'deloitte-indonesia-narasumber-2026',
  'buka-bersama-pengurus-dan-member-2026',
  'rapat-kerja-tahunan-periklindo-2026',
];

function normalizePhoto(photo) {
  const normalized = {
    id: photo.id,
    src: photo.src,
    width: photo.width,
    height: photo.height,
  };
  if (photo.subGroup) {
    normalized.subGroup = photo.subGroup;
  }
  return normalized;
}

function buildSubGroups(photos, labels) {
  return labels.map((label) => ({
    id: label.toLowerCase().replace(/\s+/g, '-'),
    label,
    count: photos.filter((photo) => photo.subGroup === label).length,
  }));
}

function main() {
  if (!fs.existsSync(LOCAL_MANIFEST_PATH)) {
    throw new Error(`Local manifest tidak ditemukan: ${LOCAL_MANIFEST_PATH}`);
  }
  if (!fs.existsSync(R2_INDEX_PATH)) {
    throw new Error(`R2 gallery index tidak ditemukan: ${R2_INDEX_PATH}`);
  }

  const localManifest = JSON.parse(fs.readFileSync(LOCAL_MANIFEST_PATH, 'utf8'));
  const r2Index = JSON.parse(fs.readFileSync(R2_INDEX_PATH, 'utf8'));
  const r2RawAlbums = Array.isArray(r2Index) ? r2Index : r2Index.albums;

  if (!Array.isArray(r2RawAlbums)) {
    throw new Error('Format scripts/.r2-gallery-index.json tidak valid: albums bukan array.');
  }

  // 1. Build 3 local album entries
  const localEntries = LOCAL_ALBUM_DEFS.map((def) => {
    const rawPhotos = localManifest[def.slug];
    if (!Array.isArray(rawPhotos) || rawPhotos.length === 0) {
      throw new Error(`Foto album lokal tidak ditemukan atau kosong untuk slug: ${def.slug}`);
    }

    const photos = rawPhotos.map(normalizePhoto);
    const summary = {
      id: def.id,
      slug: def.slug,
      title: def.title,
      category: def.category,
      year: def.year,
      description: def.description,
      ...(def.dateLabel ? { dateLabel: def.dateLabel } : {}),
      ...(def.location ? { location: def.location } : {}),
      coverImageUrl: def.coverImageUrl,
      photoCount: photos.length,
      storage: 'local',
      ...(def.subGroupLabels ? { subGroups: buildSubGroups(photos, def.subGroupLabels) } : {}),
    };

    return { summary, photos };
  });

  // 2. Build 43 R2 album entries
  const r2Entries = r2RawAlbums.map((album) => {
    if (!Array.isArray(album.photos) || album.photos.length === 0) {
      throw new Error(`Foto album R2 tidak ditemukan atau kosong untuk slug: ${album.slug}`);
    }

    const photos = album.photos.map(normalizePhoto);
    const summary = {
      id: album.id,
      slug: album.slug,
      title: album.title,
      category: album.category,
      year: album.year,
      description: album.description,
      ...(album.dateLabel ? { dateLabel: album.dateLabel } : {}),
      ...(album.location ? { location: album.location } : {}),
      coverImageUrl: album.coverImageUrl,
      photoCount: photos.length,
      storage: 'r2',
      ...(Array.isArray(album.subGroups) && album.subGroups.length > 0
        ? { subGroups: album.subGroups }
        : {}),
    };

    return { summary, photos };
  });

  // 3. Order all 46 albums from newest -> oldest (2026 -> 2021)
  const orderedEntries = [];

  for (const year of YEAR_ORDER) {
    if (year === 2026) {
      const local2026 = localEntries.filter((entry) => entry.summary.year === 2026);
      const r22026 = r2Entries.filter((entry) => entry.summary.year === 2026);

      r22026.sort((a, b) => {
        const idxA = R2_2026_PREFERRED_ORDER.indexOf(a.summary.slug);
        const idxB = R2_2026_PREFERRED_ORDER.indexOf(b.summary.slug);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return 0;
      });

      orderedEntries.push(...local2026, ...r22026);
    } else {
      // Preserve relative order from .r2-gallery-index.json (flagship PEVS/PEVC first, then kegiatan)
      const yearR2 = r2Entries.filter((entry) => entry.summary.year === year);
      orderedEntries.push(...yearR2);
    }
  }

  // Catch any album with a year outside YEAR_ORDER (defensive)
  const includedSlugs = new Set(orderedEntries.map((entry) => entry.summary.slug));
  for (const entry of [...localEntries, ...r2Entries]) {
    if (!includedSlugs.has(entry.summary.slug)) {
      orderedEntries.push(entry);
    }
  }

  // 4. Write 46 split JSON files to public/data/gallery/<slug>.json
  fs.mkdirSync(PUBLIC_GALLERY_DATA_DIR, { recursive: true });
  for (const existingFile of fs.readdirSync(PUBLIC_GALLERY_DATA_DIR)) {
    if (existingFile.endsWith('.json')) {
      fs.unlinkSync(path.join(PUBLIC_GALLERY_DATA_DIR, existingFile));
    }
  }

  for (const { summary, photos } of orderedEntries) {
    const outFile = path.join(PUBLIC_GALLERY_DATA_DIR, `${summary.slug}.json`);
    fs.writeFileSync(outFile, JSON.stringify(photos), 'utf8');
  }

  // 5. Write archive summary manifest (metadata only, no photos array)
  const summaries = orderedEntries.map((entry) => entry.summary);
  fs.mkdirSync(path.dirname(ARCHIVE_MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(ARCHIVE_MANIFEST_PATH, JSON.stringify(summaries, null, 2) + '\n', 'utf8');

  // 6. Strict automatic validation
  const errors = [];

  if (summaries.length !== EXPECTED_TOTAL_ALBUMS) {
    errors.push(`Jumlah album ${summaries.length}, seharusnya ${EXPECTED_TOTAL_ALBUMS}.`);
  }

  const uniqueSlugs = new Set(summaries.map((s) => s.slug));
  if (uniqueSlugs.size !== summaries.length) {
    errors.push(`Ditemukan slug duplikat: ${summaries.length} album vs ${uniqueSlugs.size} slug unik.`);
  }

  let localPhotoTotal = 0;
  let r2PhotoTotal = 0;
  const yearCounts = new Map();

  for (const summary of summaries) {
    if ('photos' in summary) {
      errors.push(`Summary album ${summary.slug} tidak boleh mengandung properti photos.`);
    }

    if (summary.storage === 'local') {
      localPhotoTotal += summary.photoCount;
    } else if (summary.storage === 'r2') {
      r2PhotoTotal += summary.photoCount;
    } else {
      errors.push(`Storage tidak valid pada album ${summary.slug}: ${summary.storage}`);
    }

    yearCounts.set(summary.year, (yearCounts.get(summary.year) ?? 0) + 1);

    // Validate split JSON file
    const splitPath = path.join(PUBLIC_GALLERY_DATA_DIR, `${summary.slug}.json`);
    if (!fs.existsSync(splitPath)) {
      errors.push(`File split JSON tidak ditemukan: ${splitPath}`);
      continue;
    }

    const parsedPhotos = JSON.parse(fs.readFileSync(splitPath, 'utf8'));
    if (!Array.isArray(parsedPhotos) || parsedPhotos.length !== summary.photoCount) {
      errors.push(
        `Ketidakcocokan jumlah foto untuk ${summary.slug}: file=${parsedPhotos?.length}, summary=${summary.photoCount}`
      );
    }

    // Validate subGroups sum & photo mapping
    if (summary.subGroups && summary.subGroups.length > 0) {
      const subGroupSum = summary.subGroups.reduce((acc, sg) => acc + sg.count, 0);
      if (subGroupSum !== summary.photoCount) {
        errors.push(
          `Jumlah subGroups (${subGroupSum}) tidak cocok dengan photoCount (${summary.photoCount}) pada ${summary.slug}.`
        );
      }
      for (const sg of summary.subGroups) {
        const actualCount = parsedPhotos.filter((p) => p.subGroup === sg.label).length;
        if (actualCount !== sg.count) {
          errors.push(
            `SubGroup "${sg.label}" pada ${summary.slug}: actual=${actualCount}, summary=${sg.count}`
          );
        }
      }
    }
  }

  const totalPhotos = localPhotoTotal + r2PhotoTotal;
  if (localPhotoTotal !== EXPECTED_LOCAL_PHOTOS) {
    errors.push(`Total foto lokal ${localPhotoTotal}, seharusnya ${EXPECTED_LOCAL_PHOTOS}.`);
  }
  if (r2PhotoTotal !== EXPECTED_R2_PHOTOS) {
    errors.push(`Total foto R2 ${r2PhotoTotal}, seharusnya ${EXPECTED_R2_PHOTOS}.`);
  }
  if (totalPhotos !== EXPECTED_TOTAL_PHOTOS) {
    errors.push(`Total semua foto ${totalPhotos}, seharusnya ${EXPECTED_TOTAL_PHOTOS}.`);
  }

  const writtenJsonFiles = fs
    .readdirSync(PUBLIC_GALLERY_DATA_DIR)
    .filter((f) => f.endsWith('.json'));
  if (writtenJsonFiles.length !== EXPECTED_TOTAL_ALBUMS) {
    errors.push(
      `Jumlah file di public/data/gallery/ adalah ${writtenJsonFiles.length}, seharusnya ${EXPECTED_TOTAL_ALBUMS}.`
    );
  }

  const archiveSizeBytes = fs.statSync(ARCHIVE_MANIFEST_PATH).size;
  if (archiveSizeBytes >= MAX_ARCHIVE_MANIFEST_BYTES) {
    errors.push(
      `Ukuran gallery-archive-manifest.json (${archiveSizeBytes} bytes) melebihi batas ${MAX_ARCHIVE_MANIFEST_BYTES} bytes.`
    );
  }

  if (errors.length > 0) {
    console.error('❌ Validasi split manifest GAGAL:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('✅ Split gallery manifest berhasil dibuat & tervalidasi!');
  console.log(`- Total album: ${summaries.length} (unik: ${uniqueSlugs.size})`);
  console.log(`- Total foto : ${totalPhotos} (${localPhotoTotal} lokal + ${r2PhotoTotal} R2)`);
  console.log(
    `- Sebaran tahun: ${YEAR_ORDER.map((y) => `${y}=${yearCounts.get(y) ?? 0}`).join(', ')}`
  );
  console.log(
    `- Split JSON : ${writtenJsonFiles.length} file di ${path.relative(ROOT_DIR, PUBLIC_GALLERY_DATA_DIR)}`
  );
  console.log(
    `- Summary    : ${path.relative(ROOT_DIR, ARCHIVE_MANIFEST_PATH)} (${(archiveSizeBytes / 1024).toFixed(2)} KB < 50 KB)`
  );
}

main();
