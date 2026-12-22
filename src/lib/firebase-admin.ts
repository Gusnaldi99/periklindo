import { existsSync, readFileSync, writeFileSync } from 'fs';
import os from 'os';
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

type FirebaseAdminCredentials = {
  type?: string;
  client_email?: string;
  private_key?: string;
  project_id?: string;
  client_id?: string;
  client_secret?: string;
  refresh_token?: string;
};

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

function parseCredentialsJson(raw: string): FirebaseAdminCredentials | null {
  try {
    return JSON.parse(raw) as FirebaseAdminCredentials;
  } catch {
    return null;
  }
}

function readCredentialsFromEnv(): FirebaseAdminCredentials | null {
  const inline = process.env.FIREBASE_ADMIN_CREDENTIALS_JSON?.trim();
  if (!inline) return null;
  return parseCredentialsJson(inline);
}

function readCredentialsFromFile(): {
  credentials: FirebaseAdminCredentials;
  credentialsPath: string;
} | null {
  const credentialsPath = resolveCredentialsPath();
  if (!credentialsPath) return null;

  try {
    const credentials = parseCredentialsJson(
      readFileSync(/*turbopackIgnore: true*/ credentialsPath, 'utf8')
    );
    if (!credentials) return null;
    return { credentials, credentialsPath };
  } catch {
    return null;
  }
}

function materializeAdcFile(credentials: FirebaseAdminCredentials): string {
  const credentialsPath = path.join(os.tmpdir(), 'periklindo-firebase-adc.json');
  writeFileSync(credentialsPath, JSON.stringify(credentials), {
    encoding: 'utf8',
    mode: 0o600,
  });
  return credentialsPath;
}

function buildCredential(): Credential | null {
  const fromEnv = readCredentialsFromEnv();
  const fromFile = fromEnv ? null : readCredentialsFromFile();
  const credentials = fromEnv ?? fromFile?.credentials ?? null;
  if (!credentials) return null;

  try {
    if (
      credentials.type === 'service_account' &&
      credentials.client_email &&
      credentials.private_key
    ) {
      return cert({
        projectId: credentials.project_id,
        clientEmail: credentials.client_email,
        privateKey: credentials.private_key,
      });
    }

    // authorized_user ADC — google-auth needs a credential file path
    const credentialsPath =
      fromFile?.credentialsPath ?? materializeAdcFile(credentials);
    process.env.GOOGLE_APPLICATION_CREDENTIALS = credentialsPath;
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
  const hasCredentials =
    Boolean(process.env.FIREBASE_ADMIN_CREDENTIALS_JSON?.trim()) ||
    resolveCredentialsPath() !== null;

  return (
    hasCredentials &&
    Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim())
  );
}

export function getAdminFirestore(): Firestore | null {
  const app = getAdminApp();
  if (!app) return null;
  return getFirestore(app);
}
