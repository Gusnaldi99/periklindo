import { existsSync, readFileSync } from 'fs';
import path from 'path';
import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
  type Credential,
} from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

function resolveCredentialsPath(): string | null {
  const configured =
    process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim() ||
    process.env.FIREBASE_ADMIN_CREDENTIALS_PATH?.trim() ||
    '.firebase-adc.json';

  const candidates = [
    path.isAbsolute(configured)
      ? configured
      : path.join(/*turbopackIgnore: true*/ process.cwd(), configured),
    path.join(/*turbopackIgnore: true*/ process.cwd(), '.firebase-adc.json'),
    path.join(/*turbopackIgnore: true*/ process.cwd(), '.firebase-admin.json'),
  ];

  return candidates.find((candidate) => existsSync(/*turbopackIgnore: true*/ candidate)) ?? null;
}

function buildCredential(): Credential | null {
  const credentialsPath = resolveCredentialsPath();
  if (!credentialsPath) return null;

  try {
    const raw = JSON.parse(
      readFileSync(/*turbopackIgnore: true*/ credentialsPath, 'utf8')
    ) as {
      type?: string;
      client_email?: string;
      private_key?: string;
      project_id?: string;
    };

    if (raw.type === 'service_account' && raw.client_email && raw.private_key) {
      return cert({
        projectId: raw.project_id,
        clientEmail: raw.client_email,
        privateKey: raw.private_key,
      });
    }

    // authorized_user ADC — let google-auth resolve via env path
    if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      process.env.GOOGLE_APPLICATION_CREDENTIALS = credentialsPath;
    }
    return applicationDefault();
  } catch {
    return null;
  }
}

function getAdminApp(): App | null {
  const existing = getApps()[0];
  if (existing) return existing;

  const projectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    process.env.GCLOUD_PROJECT?.trim() ||
    process.env.GOOGLE_CLOUD_PROJECT?.trim();

  const credential = buildCredential();
  if (!credential || !projectId) return null;

  try {
    return initializeApp({ credential, projectId });
  } catch {
    return null;
  }
}

export function isFirebaseAdminConfigured(): boolean {
  return resolveCredentialsPath() !== null && Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim()
  );
}

export function getAdminFirestore(): Firestore | null {
  const app = getAdminApp();
  if (!app) return null;
  return getFirestore(app);
}
