import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { pathToFileURL } from 'url';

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

function loadMockNews() {
  // Compile-free: read mock via dynamic import of TS is hard; duplicate minimal seed
  // by importing the built path is unavailable. Use a tiny Node loader for the TS file
  // through tsx if present; otherwise parse the exported array with a regex fallback.
  const mockPath = path.join(projectRoot, 'src', 'data', 'mock-data.ts');
  const source = readFileSync(mockPath, 'utf8');
  const start = source.indexOf('export const newsPosts');
  if (start < 0) throw new Error('newsPosts not found in mock-data.ts');
  const assign = source.indexOf('= [', start);
  if (assign < 0) throw new Error('newsPosts assignment not found');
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
  if (end < 0) throw new Error('Failed to parse newsPosts array');
  // Evaluate as JS object literal (TypeScript-compatible subset in this file)
  const literal = source
    .slice(arrayStart, end)
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/,(\s*[}\]])/g, '$1');
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${literal});`)();
}

const app = initAdmin();
const db = getFirestore(app);
const posts = loadMockNews();

let written = 0;
let skipped = 0;

for (const post of posts) {
  const id = post.id;
  const ref = db.collection('news_articles').doc(id);
  const existing = await ref.get();
  if (existing.exists) {
    skipped++;
    continue;
  }

  const payload = {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    thumbnailUrl: post.thumbnailUrl,
    category: post.category,
    author: post.author,
    publishedAt: post.publishedAt,
    isFeatured: post.isFeatured === true,
    isPublished: post.isPublished !== false,
    updatedAt: new Date().toISOString(),
  };
  if (post.mediaType) payload.mediaType = post.mediaType;
  if (post.externalUrl) payload.externalUrl = post.externalUrl;
  if (post.sourceName) payload.sourceName = post.sourceName;

  await ref.set(payload);
  written++;
}

console.log(
  JSON.stringify({
    ok: true,
    written,
    skipped,
    total: posts.length,
  })
);
