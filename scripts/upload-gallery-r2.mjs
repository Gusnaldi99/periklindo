/**
 * CR04 — Pipeline pemetaan & upload 3.475 foto galeri (83 folder -> 43 album) ke Cloudflare R2.
 *
 * Cara jalan:
 *   node scripts/upload-gallery-r2.mjs --dry-run
 *   npm run gallery:upload-r2
 *
 * Fitur:
 * - Fail-fast validasi 100% pemetaan 83 folder & 3.475 file .webp (0 terlewat, 0 ganda)
 * - Windows long-path support (\\?\) untuk path >260 karakter
 * - Baca dimensi WebP langsung dari header binary RIFF (tanpa tool gambar / dep eksternal)
 * - Idempoten via ListObjectsV2Command pada prefix gallery/
 * - Worker pool concurrency 12 + retry 3x exponential backoff
 * - Menulis indeks mentah ke scripts/.r2-gallery-index.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  ARCHIVE_ALBUMS,
  EXPECTED_ALBUM_COUNT,
  EXPECTED_FOLDER_COUNT,
  EXPECTED_PHOTO_COUNT,
  SOURCE_ARCHIVE_SEGMENTS,
} from './gallery-archive-config.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SOURCE_ROOT = path.join(ROOT_DIR, ...SOURCE_ARCHIVE_SEGMENTS);
const OUTPUT_INDEX_PATH = path.join(ROOT_DIR, 'scripts', '.r2-gallery-index.json');

const FALLBACK_DIMENSIONS = { width: 1200, height: 800 };
const CONCURRENCY = 12;
const MAX_RETRIES = 3;
const R2_PREFIX = 'gallery/';
const CACHE_CONTROL_IMMUTABLE = 'public, max-age=31536000, immutable';

const IS_DRY_RUN = process.argv.includes('--dry-run');

function loadEnvLocal() {
  const envPath = path.join(ROOT_DIR, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function readEnv(name) {
  const value = process.env[name]?.trim();
  return value || undefined;
}

function getR2Config() {
  const endpoint = readEnv('VITE_R2_ENDPOINT') ?? readEnv('R2_ENDPOINT');
  const accessKeyId = readEnv('VITE_R2_ACCESS_KEY_ID') ?? readEnv('R2_ACCESS_KEY_ID');
  const secretAccessKey =
    readEnv('VITE_R2_SECRET_ACCESS_KEY') ?? readEnv('R2_SECRET_ACCESS_KEY');
  const bucketName = readEnv('VITE_R2_BUCKET_NAME') ?? readEnv('R2_BUCKET_NAME');
  const publicUrl = readEnv('VITE_R2_PUBLIC_URL') ?? readEnv('R2_PUBLIC_URL');

  if (!endpoint || !accessKeyId || !secretAccessKey || !bucketName || !publicUrl) {
    return null;
  }

  return {
    endpoint,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicUrl: publicUrl.replace(/\/$/, ''),
  };
}

/**
 * Windows MAX_PATH (>260 chars) helper.
 */
function toLongPath(absPath) {
  const resolved = path.resolve(absPath);
  if (process.platform !== 'win32') return resolved;
  if (resolved.startsWith('\\\\?\\')) return resolved;
  if (resolved.startsWith('\\\\')) {
    return `\\\\?\\UNC\\${resolved.slice(2)}`;
  }
  return `\\\\?\\${resolved}`;
}

function numericCompare(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Parse WebP dimensions directly from RIFF binary header chunks
 * (VP8X, VP8L, or VP8 ) without external dependencies.
 */
function readWebpDimensions(filePath) {
  let fd;
  try {
    fd = fs.openSync(toLongPath(filePath), 'r');
    const headerBuf = Buffer.alloc(64);
    const bytesRead = fs.readSync(fd, headerBuf, 0, headerBuf.length, 0);
    if (bytesRead < 12) return { ...FALLBACK_DIMENSIONS, fallback: true };

    const riff = headerBuf.toString('ascii', 0, 4);
    const webp = headerBuf.toString('ascii', 8, 12);
    if (riff !== 'RIFF' || webp !== 'WEBP') {
      return { ...FALLBACK_DIMENSIONS, fallback: true };
    }

    const stats = fs.fstatSync(fd);
    let offset = 12;
    const chunkHeader = Buffer.alloc(8);

    while (offset + 8 <= stats.size) {
      const n = fs.readSync(fd, chunkHeader, 0, 8, offset);
      if (n < 8) break;

      const chunkType = chunkHeader.toString('ascii', 0, 4);
      const chunkSize = chunkHeader.readUInt32LE(4);
      const payloadOffset = offset + 8;

      if (chunkType === 'VP8X' && chunkSize >= 10 && payloadOffset + 10 <= stats.size) {
        const payload = Buffer.alloc(10);
        fs.readSync(fd, payload, 0, 10, payloadOffset);
        const width = 1 + (payload[4] | (payload[5] << 8) | (payload[6] << 16));
        const height = 1 + (payload[7] | (payload[8] << 8) | (payload[9] << 16));
        if (width > 0 && height > 0) return { width, height, fallback: false };
      } else if (chunkType === 'VP8L' && chunkSize >= 5 && payloadOffset + 5 <= stats.size) {
        const payload = Buffer.alloc(5);
        fs.readSync(fd, payload, 0, 5, payloadOffset);
        if (payload[0] === 0x2f) {
          const bits = payload.readUInt32LE(1);
          const width = (bits & 0x3fff) + 1;
          const height = ((bits >> 14) & 0x3fff) + 1;
          if (width > 0 && height > 0) return { width, height, fallback: false };
        }
      } else if (chunkType === 'VP8 ' && chunkSize >= 10 && payloadOffset + 10 <= stats.size) {
        const payload = Buffer.alloc(10);
        fs.readSync(fd, payload, 0, 10, payloadOffset);
        const isKeyframe = (payload[0] & 0x01) === 0;
        const hasStartCode =
          payload[3] === 0x9d && payload[4] === 0x01 && payload[5] === 0x2a;
        if (isKeyframe && hasStartCode) {
          const width = payload.readUInt16LE(6) & 0x3fff;
          const height = payload.readUInt16LE(8) & 0x3fff;
          if (width > 0 && height > 0) return { width, height, fallback: false };
        }
      }

      offset = payloadOffset + chunkSize + (chunkSize % 2);
    }
  } catch (err) {
    console.warn(`[r2-gallery] Gagal membaca dimensi ${filePath}: ${err.message}`);
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }

  return { ...FALLBACK_DIMENSIONS, fallback: true };
}

function listWebpFilesInFolder(folderPath) {
  const entries = fs.readdirSync(toLongPath(folderPath), { withFileTypes: true });
  const nonWebp = entries.filter(
    (e) => e.isFile() && !e.name.toLowerCase().endsWith('.webp')
  );
  if (nonWebp.length > 0) {
    throw new Error(
      `Ditemukan ${nonWebp.length} file non-.webp di ${folderPath}: ${nonWebp
        .slice(0, 5)
        .map((e) => e.name)
        .join(', ')}`
    );
  }

  return entries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.webp'))
    .map((e) => e.name)
    .sort(numericCompare);
}

function validateAndPlan(publicBaseUrl) {
  if (!fs.existsSync(toLongPath(SOURCE_ROOT))) {
    throw new Error(`Direktori sumber arsip tidak ditemukan: ${SOURCE_ROOT}`);
  }

  if (ARCHIVE_ALBUMS.length !== EXPECTED_ALBUM_COUNT) {
    throw new Error(
      `Jumlah album di config (${ARCHIVE_ALBUMS.length}) !== expected (${EXPECTED_ALBUM_COUNT})`
    );
  }

  // 1. Validate exact 1-to-1 folder mapping
  const actualFolders = fs
    .readdirSync(toLongPath(SOURCE_ROOT), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  const actualFolderSet = new Set(actualFolders);
  const mappedFolders = new Set();
  const duplicateFolders = [];
  const missingFolders = [];
  const seenSlugs = new Set();

  for (const album of ARCHIVE_ALBUMS) {
    if (seenSlugs.has(album.slug)) {
      throw new Error(`Duplicate album slug di config: ${album.slug}`);
    }
    seenSlugs.add(album.slug);

    const sources = album.subGroups
      ? album.subGroups.map((sg) => sg.sourceFolder)
      : [album.sourceFolder];

    for (const folder of sources) {
      if (!folder) {
        throw new Error(`Album ${album.slug} tidak memiliki sourceFolder valid`);
      }
      if (mappedFolders.has(folder)) {
        duplicateFolders.push(folder);
      }
      mappedFolders.add(folder);
      if (!actualFolderSet.has(folder)) {
        missingFolders.push(folder);
      }
    }
  }

  const unmappedFolders = actualFolders.filter((f) => !mappedFolders.has(f));

  if (
    duplicateFolders.length > 0 ||
    missingFolders.length > 0 ||
    unmappedFolders.length > 0 ||
    actualFolders.length !== EXPECTED_FOLDER_COUNT ||
    mappedFolders.size !== EXPECTED_FOLDER_COUNT
  ) {
    const details = [
      `actualFolders=${actualFolders.length}`,
      `mappedFolders=${mappedFolders.size}`,
      `expected=${EXPECTED_FOLDER_COUNT}`,
      duplicateFolders.length ? `duplicates=[${duplicateFolders.join(', ')}]` : null,
      missingFolders.length ? `missing=[${missingFolders.join(', ')}]` : null,
      unmappedFolders.length ? `unmapped=[${unmappedFolders.join(', ')}]` : null,
    ]
      .filter(Boolean)
      .join(' | ');
    throw new Error(`Validasi pemetaan folder gagal: ${details}`);
  }

  // 2. Scan all files, read WebP dimensions & build deterministic upload tasks
  const albumsIndex = [];
  const uploadTasks = [];
  let totalPhotos = 0;
  let totalBytes = 0;
  let fallbackCount = 0;
  let longPathCount = 0;

  for (const album of ARCHIVE_ALBUMS) {
    const photos = [];
    const subGroupSummaries = [];

    if (album.subGroups) {
      for (const sg of album.subGroups) {
        const folderPath = path.join(SOURCE_ROOT, sg.sourceFolder);
        const files = listWebpFilesInFolder(folderPath);

        if (sg.expectedCount !== undefined && files.length !== sg.expectedCount) {
          throw new Error(
            `Jumlah file di ${sg.sourceFolder} (${files.length}) !== expected (${sg.expectedCount})`
          );
        }

        for (let i = 0; i < files.length; i++) {
          const fileName = files[i];
          const absFilePath = path.join(folderPath, fileName);
          if (absFilePath.length > 260) longPathCount++;

          const stat = fs.statSync(toLongPath(absFilePath));
          if (stat.size <= 0) {
            throw new Error(`File kosong (0 byte): ${absFilePath}`);
          }
          totalBytes += stat.size;

          const { width, height, fallback } = readWebpDimensions(absFilePath);
          if (fallback) fallbackCount++;

          const num = String(i + 1).padStart(3, '0');
          const key = `gallery/${album.slug}/${sg.id}/${num}.webp`;
          const src = `${publicBaseUrl}/${key}`;

          photos.push({
            id: `${album.slug}-${sg.id}-${num}`,
            key,
            src,
            width,
            height,
            subGroup: sg.label,
          });

          uploadTasks.push({
            albumSlug: album.slug,
            key,
            absFilePath,
            size: stat.size,
          });
        }

        subGroupSummaries.push({
          id: sg.id,
          label: sg.label,
          count: files.length,
        });
      }
    } else {
      const folderPath = path.join(SOURCE_ROOT, album.sourceFolder);
      const files = listWebpFilesInFolder(folderPath);

      if (album.expectedCount !== undefined && files.length !== album.expectedCount) {
        throw new Error(
          `Jumlah file di ${album.sourceFolder} (${files.length}) !== expected (${album.expectedCount})`
        );
      }

      for (let i = 0; i < files.length; i++) {
        const fileName = files[i];
        const absFilePath = path.join(folderPath, fileName);
        if (absFilePath.length > 260) longPathCount++;

        const stat = fs.statSync(toLongPath(absFilePath));
        if (stat.size <= 0) {
          throw new Error(`File kosong (0 byte): ${absFilePath}`);
        }
        totalBytes += stat.size;

        const { width, height, fallback } = readWebpDimensions(absFilePath);
        if (fallback) fallbackCount++;

        const num = String(i + 1).padStart(3, '0');
        const key = `gallery/${album.slug}/${num}.webp`;
        const src = `${publicBaseUrl}/${key}`;

        photos.push({
          id: `${album.slug}-${num}`,
          key,
          src,
          width,
          height,
        });

        uploadTasks.push({
          albumSlug: album.slug,
          key,
          absFilePath,
          size: stat.size,
        });
      }
    }

    if (photos.length !== album.expectedCount) {
      throw new Error(
        `Total foto album ${album.slug} (${photos.length}) !== expected (${album.expectedCount})`
      );
    }

    // Prefer first landscape photo (width > height) as cover
    const coverPhoto = photos.find((p) => p.width > p.height) ?? photos[0];

    const albumRecord = {
      id: `album-${album.slug}`,
      slug: album.slug,
      title: album.title,
      category: album.category,
      year: album.year,
      dateLabel: album.dateLabel,
      ...(album.location ? { location: album.location } : {}),
      description: album.description,
      coverImageUrl: coverPhoto.src,
      photoCount: photos.length,
      ...(subGroupSummaries.length > 0 ? { subGroups: subGroupSummaries } : {}),
      photos,
    };

    albumsIndex.push(albumRecord);
    totalPhotos += photos.length;
  }

  if (totalPhotos !== EXPECTED_PHOTO_COUNT) {
    throw new Error(
      `Total foto (${totalPhotos}) !== expected (${EXPECTED_PHOTO_COUNT})`
    );
  }

  return {
    albumsIndex,
    uploadTasks,
    stats: {
      folders: actualFolders.length,
      albums: albumsIndex.length,
      photos: totalPhotos,
      totalBytes,
      fallbackCount,
      longPathCount,
    },
  };
}

async function listExistingGalleryKeys(client, bucketName) {
  const existingKeys = new Set();
  let continuationToken;

  do {
    const res = await client.send(
      new ListObjectsV2Command({
        Bucket: bucketName,
        Prefix: R2_PREFIX,
        ContinuationToken: continuationToken,
      })
    );

    if (res.Contents) {
      for (const obj of res.Contents) {
        if (obj.Key && (obj.Size ?? 0) > 0) {
          existingKeys.add(obj.Key);
        }
      }
    }

    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  return existingKeys;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function uploadWithRetry(client, bucketName, task) {
  const body = fs.readFileSync(toLongPath(task.absFilePath));
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await client.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: task.key,
          Body: body,
          ContentType: 'image/webp',
          CacheControl: CACHE_CONTROL_IMMUTABLE,
        })
      );
      return;
    } catch (err) {
      lastError = err;
      if (attempt < MAX_RETRIES) {
        const delayMs = 500 * Math.pow(3, attempt - 1) + Math.floor(Math.random() * 250);
        await sleep(delayMs);
      }
    }
  }

  throw lastError;
}

async function runUploadPool(client, bucketName, albumsIndex, uploadTasks, existingKeys) {
  const albumProgress = new Map();
  for (const album of albumsIndex) {
    albumProgress.set(album.slug, {
      total: album.photoCount,
      done: 0,
      uploaded: 0,
      skipped: 0,
      failed: 0,
      logged: false,
    });
  }

  let completedAlbums = 0;
  let totalUploaded = 0;
  let totalSkipped = 0;
  let totalFailed = 0;
  const failures = [];

  let cursor = 0;

  function maybeLogAlbumDone(slug) {
    const p = albumProgress.get(slug);
    if (!p || p.logged || p.done < p.total) return;
    p.logged = true;
    completedAlbums++;
    console.log(
      `[${String(completedAlbums).padStart(2, '0')}/${albumsIndex.length}] ${slug}: ${p.total} foto (uploaded: ${p.uploaded}, skipped: ${p.skipped}, failed: ${p.failed})`
    );
  }

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= uploadTasks.length) return;

      const task = uploadTasks[idx];
      const p = albumProgress.get(task.albumSlug);

      if (existingKeys.has(task.key)) {
        p.skipped++;
        totalSkipped++;
        p.done++;
        maybeLogAlbumDone(task.albumSlug);
        continue;
      }

      try {
        await uploadWithRetry(client, bucketName, task);
        p.uploaded++;
        totalUploaded++;
      } catch (err) {
        p.failed++;
        totalFailed++;
        failures.push({ key: task.key, message: err?.message ?? String(err) });
      } finally {
        p.done++;
        maybeLogAlbumDone(task.albumSlug);
      }
    }
  }

  const workers = Array.from({ length: CONCURRENCY }, () => worker());
  await Promise.all(workers);

  return { totalUploaded, totalSkipped, totalFailed, failures };
}

async function main() {
  loadEnvLocal();
  const config = getR2Config();

  if (!config && !IS_DRY_RUN) {
    throw new Error(
      'Konfigurasi R2 tidak lengkap di environment / .env.local (butuh R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL).'
    );
  }

  const publicBaseUrl = config ? config.publicUrl : 'https://r2-dry-run.local';
  const startedAt = Date.now();

  console.log(
    `[r2-gallery] Mode: ${IS_DRY_RUN ? 'DRY-RUN (tanpa upload)' : 'UPLOAD KE CLOUDFLARE R2'}`
  );
  console.log('[r2-gallery] Memvalidasi 83 folder & membaca dimensi header WebP...');

  const { albumsIndex, uploadTasks, stats } = validateAndPlan(publicBaseUrl);
  const totalMB = (stats.totalBytes / (1024 * 1024)).toFixed(2);

  console.log(
    `[r2-gallery] Validasi OK: ${stats.folders} folder | ${stats.albums} album | ${stats.photos} foto | ${totalMB} MB | long-path (>260 char): ${stats.longPathCount} | fallback dimensi: ${stats.fallbackCount}`
  );

  if (stats.fallbackCount > 0) {
    throw new Error(
      `Ditemukan ${stats.fallbackCount} foto dengan fallback dimensi WebP. Periksa file sumber sebelum upload.`
    );
  }

  const nonLandscapeCovers = albumsIndex.filter((a) => {
    const cover = a.photos.find((p) => p.src === a.coverImageUrl);
    return !cover || cover.width <= cover.height;
  });
  if (nonLandscapeCovers.length > 0) {
    console.warn(
      `[r2-gallery] Catatan: ${nonLandscapeCovers.length} album tidak memiliki foto landscape (fallback ke foto pertama): ${nonLandscapeCovers
        .map((a) => a.slug)
        .join(', ')}`
    );
  }

  if (IS_DRY_RUN) {
    console.log('\n[r2-gallery] Ringkasan 43 album (dry-run):');
    for (let i = 0; i < albumsIndex.length; i++) {
      const a = albumsIndex[i];
      const sgInfo = a.subGroups ? ` (${a.subGroups.length} sub-grup)` : '';
      console.log(
        `  ${String(i + 1).padStart(2, '0')}. ${a.slug} — ${a.photoCount} foto${sgInfo}`
      );
    }
    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(2);
    console.log(`\n[r2-gallery] Dry-run selesai dalam ${elapsedSec}s.`);
    return;
  }

  const client = new S3Client({
    region: 'auto',
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });

  console.log(`[r2-gallery] Memeriksa objek eksisting pada prefix "${R2_PREFIX}" di bucket...`);
  const existingKeys = await listExistingGalleryKeys(client, config.bucketName);
  console.log(`[r2-gallery] Ditemukan ${existingKeys.size} objek non-empty eksisting di R2.`);

  console.log(
    `[r2-gallery] Memulai upload paralel (concurrency=${CONCURRENCY}, retries=${MAX_RETRIES})...`
  );
  const { totalUploaded, totalSkipped, totalFailed, failures } = await runUploadPool(
    client,
    config.bucketName,
    albumsIndex,
    uploadTasks,
    existingKeys
  );

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `\n[r2-gallery] Ringkasan upload (${elapsedSec}s): uploaded=${totalUploaded}, skipped=${totalSkipped}, failed=${totalFailed}, total=${stats.photos}`
  );

  if (totalFailed > 0) {
    console.error('[r2-gallery] Daftar kegagalan (maks 20 pertama):');
    for (const f of failures.slice(0, 20)) {
      console.error(`  - ${f.key}: ${f.message}`);
    }
    process.exitCode = 1;
    return;
  }

  const indexPayload = {
    generatedAt: new Date().toISOString(),
    bucketPrefix: R2_PREFIX,
    publicBaseUrl: config.publicUrl,
    totalAlbums: albumsIndex.length,
    totalPhotos: stats.photos,
    albums: albumsIndex,
  };

  fs.writeFileSync(OUTPUT_INDEX_PATH, JSON.stringify(indexPayload, null, 2) + '\n', 'utf8');
  console.log(
    `[r2-gallery] Indeks R2 berhasil ditulis ke ${path.relative(ROOT_DIR, OUTPUT_INDEX_PATH)}`
  );
}

main().catch((err) => {
  console.error(`[r2-gallery] FATAL: ${err?.message ?? err}`);
  process.exit(1);
});
