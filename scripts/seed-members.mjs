/**
 * C09 — Seed koleksi `member_brands` dari `memberBrands` di mock-data.ts.
 *
 * Cara jalan:
 *   npm run seed:members
 *
 * Idempotent: document id = id mock (`mb-wuling`, …).
 * Dokumen yang sudah ada di-skip agar edit admin tidak tertimpa.
 * Logo tetap path lokal `/assets/member/...` (upload R2 opsional via admin).
 */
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

const { initializeApp, applicationDefault, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

function initAdmin() {
  if (getApps().length) return getApps()[0];
  const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const raw = JSON.parse(readFileSync(credentialsPath, 'utf8'));
  const projectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    raw.project_id ||
    'periklindo-website';

  if (raw.type === 'service_account') {
    return initializeApp({
      credential: cert(raw),
      projectId,
    });
  }

  return initializeApp({
    credential: applicationDefault(),
    projectId,
  });
}

function loadMockMembers() {
  const mockPath = path.join(projectRoot, 'src', 'data', 'mock-data.ts');
  const source = readFileSync(mockPath, 'utf8');
  const start = source.indexOf('export const memberBrands');
  if (start < 0) throw new Error('memberBrands not found in mock-data.ts');
  const assign = source.indexOf('= [', start);
  if (assign < 0) throw new Error('memberBrands assignment not found');
  const arrayStart = assign + 2;
  let depth = 0;
  let end = -1;
  for (let i = arrayStart; i < source.length; i++) {
    const ch = source[i];
    if (ch === '[') depth++;
    if (ch === ']') {
      depth--;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  if (end < 0) throw new Error('Failed to parse memberBrands array');
  const literal = source
    .slice(arrayStart, end)
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/,(\s*[}\]])/g, '$1');
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${literal});`)();
}

const COLLECTION = 'member_brands';
const app = initAdmin();
const db = getFirestore(app);
const brands = loadMockMembers();

let written = 0;
let skipped = 0;

for (const brand of brands) {
  const id = brand.id;
  if (!id || typeof id !== 'string') {
    throw new Error('memberBrand tanpa id valid — batalkan seed');
  }

  const ref = db.collection(COLLECTION).doc(id);
  const existing = await ref.get();
  if (existing.exists) {
    skipped++;
    continue;
  }

  const now = new Date().toISOString();
  const payload = {
    name: brand.name,
    logoUrl: brand.logoUrl,
    category: brand.category,
    order: brand.order,
    isFeatured: brand.isFeatured === true,
    isActive: brand.isActive !== false,
    createdAt: now,
    updatedAt: now,
  };
  if (brand.websiteUrl) payload.websiteUrl = brand.websiteUrl;

  await ref.set(payload);
  written++;
}

const snapshot = await db.collection(COLLECTION).get();

console.log(
  JSON.stringify({
    ok: true,
    collection: COLLECTION,
    written,
    skipped,
    mockTotal: brands.length,
    firestoreTotal: snapshot.size,
  })
);
