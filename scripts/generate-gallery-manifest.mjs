import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const GALLERY_DIR = path.join(ROOT_DIR, 'public', 'assets', 'gallery');
const OUTPUT_FILE = path.join(ROOT_DIR, 'src', 'data', 'gallery-manifest.json');

const FALLBACK_DIMENSIONS = { width: 1200, height: 800 };
const OFFICIAL_LOCAL_ALBUM_SLUGS = [
  'audiensi-menteri-perindustrian',
  'pelantikan-pengurus-2026-2031',
  'pevs-2026',
];

function numericCompare(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

function formatSubGroupLabel(dirName) {
  return dirName
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Parse WebP dimensions directly from RIFF binary header chunks
 * (VP8X, VP8L, or VP8 ) without external dependencies.
 */
function readWebpDimensions(filePath) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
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
        const hasStartCode = payload[3] === 0x9d && payload[4] === 0x01 && payload[5] === 0x2a;
        if (isKeyframe && hasStartCode) {
          const width = payload.readUInt16LE(6) & 0x3fff;
          const height = payload.readUInt16LE(8) & 0x3fff;
          if (width > 0 && height > 0) return { width, height, fallback: false };
        }
      }

      // Chunks are padded to an even byte boundary
      offset = payloadOffset + chunkSize + (chunkSize % 2);
    }
  } catch (err) {
    console.warn(`[gallery-manifest] Gagal membaca dimensi ${filePath}:`, err.message);
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }

  return { ...FALLBACK_DIMENSIONS, fallback: true };
}

function listWebpFiles(dirPath) {
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.webp'))
    .map((entry) => entry.name)
    .sort(numericCompare);
}

function main() {
  if (!fs.existsSync(GALLERY_DIR)) {
    throw new Error(`Direktori galeri tidak ditemukan: ${GALLERY_DIR}`);
  }

  const existingDirs = new Set(
    fs
      .readdirSync(GALLERY_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  );

  const albumDirs = OFFICIAL_LOCAL_ALBUM_SLUGS.filter((slug) => {
    if (!existingDirs.has(slug)) {
      console.warn(`[gallery-manifest] Folder album lokal resmi tidak ditemukan: ${slug}`);
      return false;
    }
    return true;
  });

  const manifest = {};
  let totalPhotos = 0;
  let fallbackCount = 0;

  for (const albumSlug of albumDirs) {
    const albumPath = path.join(GALLERY_DIR, albumSlug);
    const photos = [];

    // Direct files inside album folder
    for (const fileName of listWebpFiles(albumPath)) {
      const filePath = path.join(albumPath, fileName);
      const stem = path.basename(fileName, path.extname(fileName));
      const { width, height, fallback } = readWebpDimensions(filePath);
      if (fallback) {
        fallbackCount++;
        console.warn(`[gallery-manifest] Fallback dimensi dipakai untuk ${albumSlug}/${fileName}`);
      }
      photos.push({
        id: `${albumSlug}-${stem}`,
        src: `/assets/gallery/${albumSlug}/${fileName}`,
        width,
        height,
      });
    }

    // Sub-group folders (e.g. day-1 .. day-4 under pevs-2026)
    const subDirs = fs
      .readdirSync(albumPath, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort(numericCompare);

    for (const subDir of subDirs) {
      const subDirPath = path.join(albumPath, subDir);
      const subGroupLabel = formatSubGroupLabel(subDir);
      for (const fileName of listWebpFiles(subDirPath)) {
        const filePath = path.join(subDirPath, fileName);
        const stem = path.basename(fileName, path.extname(fileName));
        const { width, height, fallback } = readWebpDimensions(filePath);
        if (fallback) {
          fallbackCount++;
          console.warn(`[gallery-manifest] Fallback dimensi dipakai untuk ${albumSlug}/${subDir}/${fileName}`);
        }
        photos.push({
          id: `${albumSlug}-${subDir}-${stem}`,
          src: `/assets/gallery/${albumSlug}/${subDir}/${fileName}`,
          width,
          height,
          subGroup: subGroupLabel,
        });
      }
    }

    manifest[albumSlug] = photos;
    totalPhotos += photos.length;
    console.log(`- ${albumSlug}: ${photos.length} foto`);
  }

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(`\nManifest ditulis ke ${path.relative(ROOT_DIR, OUTPUT_FILE)}`);
  console.log(`Total foto: ${totalPhotos}${fallbackCount > 0 ? ` (${fallbackCount} fallback)` : ''}`);
}

main();
