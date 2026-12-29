import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  type GetObjectCommandOutput,
  type HeadObjectCommandOutput,
} from '@aws-sdk/client-s3';

export type R2Config = {
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
};

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

export function getR2Config(): R2Config | null {
  const endpoint =
    readEnv('VITE_R2_ENDPOINT') ?? readEnv('R2_ENDPOINT');
  const accessKeyId =
    readEnv('VITE_R2_ACCESS_KEY_ID') ?? readEnv('R2_ACCESS_KEY_ID');
  const secretAccessKey =
    readEnv('VITE_R2_SECRET_ACCESS_KEY') ?? readEnv('R2_SECRET_ACCESS_KEY');
  const bucketName =
    readEnv('VITE_R2_BUCKET_NAME') ?? readEnv('R2_BUCKET_NAME');
  const publicUrl =
    readEnv('VITE_R2_PUBLIC_URL') ?? readEnv('R2_PUBLIC_URL');

  if (!endpoint || !accessKeyId || !secretAccessKey || !bucketName || !publicUrl) {
    return null;
  }

  return { endpoint, accessKeyId, secretAccessKey, bucketName, publicUrl };
}

export function isR2Configured(): boolean {
  return getR2Config() !== null;
}

export function getR2PublicHostname(): string | null {
  const publicUrl =
    readEnv('VITE_R2_PUBLIC_URL') ?? readEnv('R2_PUBLIC_URL');
  if (!publicUrl) return null;
  try {
    return new URL(publicUrl).hostname;
  } catch {
    return null;
  }
}

let cachedClient: { cacheKey: string; client: S3Client } | null = null;

function createR2Client(config: R2Config): S3Client {
  const cacheKey = `${config.endpoint}|${config.accessKeyId}|${config.bucketName}`;
  if (cachedClient && cachedClient.cacheKey === cacheKey) {
    return cachedClient.client;
  }

  const client = new S3Client({
    region: 'auto',
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });

  cachedClient = { cacheKey, client };
  return client;
}

export async function getR2Object(
  key: string
): Promise<GetObjectCommandOutput | null> {
  const config = getR2Config();
  if (!config) {
    throw new Error('R2_NOT_CONFIGURED');
  }

  const client = createR2Client(config);
  try {
    return await client.send(
      new GetObjectCommand({
        Bucket: config.bucketName,
        Key: key,
      })
    );
  } catch (error: unknown) {
    const err = error as { name?: string; $metadata?: { httpStatusCode?: number } };
    if (err?.name === 'NoSuchKey' || err?.$metadata?.httpStatusCode === 404) {
      return null;
    }
    throw error;
  }
}

export async function headR2Object(
  key: string
): Promise<HeadObjectCommandOutput | null> {
  const config = getR2Config();
  if (!config) {
    throw new Error('R2_NOT_CONFIGURED');
  }

  const client = createR2Client(config);
  try {
    return await client.send(
      new HeadObjectCommand({
        Bucket: config.bucketName,
        Key: key,
      })
    );
  } catch (error: unknown) {
    const err = error as { name?: string; $metadata?: { httpStatusCode?: number } };
    if (err?.name === 'NotFound' || err?.$metadata?.httpStatusCode === 404) {
      return null;
    }
    throw error;
  }
}

function slugifyFileBase(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'image';
}

function extensionForMime(mime: string): string {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'bin';
}

export type R2UploadFolder = 'news' | 'members';

export function buildObjectKey(
  folder: R2UploadFolder,
  slug: string,
  mime: string
): string {
  const base = slugifyFileBase(slug);
  const ext = extensionForMime(mime);
  return `${folder}/${Date.now()}-${base}.${ext}`;
}

export function buildNewsObjectKey(slug: string, mime: string): string {
  return buildObjectKey('news', slug, mime);
}

export function buildMemberLogoKey(slug: string, mime: string): string {
  return buildObjectKey('members', slug, mime);
}

async function uploadImageToR2(input: {
  body: Buffer;
  contentType: string;
  slug: string;
  folder: R2UploadFolder;
}): Promise<{ key: string; url: string }> {
  const config = getR2Config();
  if (!config) {
    throw new Error('R2_NOT_CONFIGURED');
  }

  const key = buildObjectKey(input.folder, input.slug, input.contentType);
  const client = createR2Client(config);

  await client.send(
    new PutObjectCommand({
      Bucket: config.bucketName,
      Key: key,
      Body: input.body,
      ContentType: input.contentType,
    })
  );

  const url = `${config.publicUrl.replace(/\/$/, '')}/${key}`;
  return { key, url };
}

export async function uploadNewsImageToR2(input: {
  body: Buffer;
  contentType: string;
  slug: string;
}): Promise<{ key: string; url: string }> {
  return uploadImageToR2({ ...input, folder: 'news' });
}

export async function uploadMemberLogoToR2(input: {
  body: Buffer;
  contentType: string;
  slug: string;
}): Promise<{ key: string; url: string }> {
  return uploadImageToR2({ ...input, folder: 'members' });
}
