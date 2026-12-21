import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const projectRoot = process.cwd();

function loadEnvLocal() {
  const envPath = path.join(projectRoot, '.env.local');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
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

loadEnvLocal();
const adc =
  process.env.GOOGLE_APPLICATION_CREDENTIALS ||
  process.env.FIREBASE_ADMIN_CREDENTIALS_PATH ||
  '.firebase-adc.json';
process.env.GOOGLE_APPLICATION_CREDENTIALS = path.isAbsolute(adc)
  ? adc
  : path.join(projectRoot, adc);

const { initializeApp, applicationDefault, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');

if (!getApps().length) {
  initializeApp({
    credential: applicationDefault(),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'periklindo-website',
  });
}

const db = getFirestore();
const results = [];

function ok(name, pass, detail) {
  results.push({ name, pass: !!pass, detail });
}

// 1) Admin user exists
try {
  const user = await getAuth().getUserByEmail(
    process.env.FIREBASE_ADMIN_EMAIL || 'admin@gmail.com'
  );
  ok('auth_admin_user', Boolean(user.uid), user.email);
} catch (error) {
  ok('auth_admin_user', false, error.message);
}

// 2) Draft must not appear in published query
const draftId = 'smoke-draft-c03';
const draftSlug = 'smoke-draft-c03-jangan-publik';
await db.collection('news_articles').doc(draftId).set({
  title: 'Smoke Draft C03',
  slug: draftSlug,
  excerpt: 'Draft untuk smoke test C03',
  content: 'Konten draft smoke test.',
  thumbnailUrl: '/assets/news/pevs-2026-game-changer.jpg',
  category: 'Siaran Pers Resmi',
  author: 'Smoke Test',
  publishedAt: new Date().toISOString().slice(0, 10),
  isFeatured: false,
  isPublished: false,
  updatedAt: new Date().toISOString(),
});

const publishedSnap = await db
  .collection('news_articles')
  .where('isPublished', '==', true)
  .get();
const draftInPublished = publishedSnap.docs.some((d) => d.id === draftId);
ok('draft_excluded_from_published', !draftInPublished, `publishedCount=${publishedSnap.size}`);

// 3) Publish test article and find by slug
const publishId = 'smoke-published-c03';
const publishSlug = 'smoke-artikel-c03-terbit';
await db.collection('news_articles').doc(publishId).set({
  title: 'Smoke Published C03',
  slug: publishSlug,
  excerpt: 'Artikel terbit smoke test C03',
  content: 'Konten publish smoke test.',
  thumbnailUrl: '/assets/news/pevs-2026-game-changer.jpg',
  category: 'Siaran Pers Resmi',
  author: 'Smoke Test',
  publishedAt: new Date().toISOString().slice(0, 10),
  isFeatured: false,
  isPublished: true,
  updatedAt: new Date().toISOString(),
});

const bySlug = await db
  .collection('news_articles')
  .where('isPublished', '==', true)
  .where('slug', '==', publishSlug)
  .get();
ok('published_found_by_slug', !bySlug.empty, publishSlug);

// 4) Seeded mock slug still present
const seeded = await db
  .collection('news_articles')
  .where(
    'slug',
    '==',
    'pevs-2026-moeldoko-sebut-kendaraan-listrik-sebagai-game-changer-ekonomi'
  )
  .get();
ok('seeded_mock_slug_present', !seeded.empty, `count=${seeded.size}`);

// 5) R2 env presence (keys may still be empty — report honestly)
const hasEndpoint = Boolean(
  process.env.VITE_R2_ENDPOINT || process.env.R2_ENDPOINT
);
const hasBucket = Boolean(
  process.env.VITE_R2_BUCKET_NAME || process.env.R2_BUCKET_NAME
);
const hasPublic = Boolean(
  process.env.VITE_R2_PUBLIC_URL || process.env.R2_PUBLIC_URL
);
const hasKeys = Boolean(
  (process.env.VITE_R2_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID) &&
    (process.env.VITE_R2_SECRET_ACCESS_KEY || process.env.R2_SECRET_ACCESS_KEY)
);
ok('r2_bucket_env', hasEndpoint && hasBucket && hasPublic, {
  hasKeys,
  publicUrl: process.env.VITE_R2_PUBLIC_URL || process.env.R2_PUBLIC_URL,
});

console.log(JSON.stringify({ results }, null, 2));
const failed = results.filter((r) => !r.pass);
process.exit(failed.length ? 1 : 0);
