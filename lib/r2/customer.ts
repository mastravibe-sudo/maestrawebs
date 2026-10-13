// path: lib/r2/customer.ts
import { ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

let cached: S3Client | null = null;

function getClient(): S3Client {
  if (!cached) {
    cached = new S3Client({
      region: "auto",
      endpoint: `https://${requireEnv("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: requireEnv("R2_ACCESS_KEY_ID"),
        secretAccessKey: requireEnv("R2_SECRET_ACCESS_KEY"),
      },
    });
  }
  return cached;
}

function publicUrl(key: string): string {
  return `${requireEnv("R2_PUBLIC_URL").replace(/\/+$/, "")}/${key}`;
}

function randomName(ext: string): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
}

async function put(key: string, body: Buffer, contentType: string): Promise<string> {
  await getClient().send(
    new PutObjectCommand({
      Bucket: requireEnv("R2_BUCKET_NAME"),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return publicUrl(key);
}

export interface SiteImage {
  url: string;
  size: number;
  modified: string;
}

export function putSiteImage(siteId: string, body: Buffer, contentType: string, ext: string): Promise<string> {
  return put(`sites/${siteId}/${randomName(ext)}`, body, contentType);
}

export function putSiteVideo(siteId: string, body: Buffer, contentType: string, ext: string): Promise<string> {
  return put(`sites/${siteId}/videos/${randomName(ext)}`, body, contentType);
}

export async function listSiteImages(siteId: string): Promise<SiteImage[]> {
  const result = await getClient().send(
    new ListObjectsV2Command({
      Bucket: requireEnv("R2_BUCKET_NAME"),
      Prefix: `sites/${siteId}/`,
      MaxKeys: 300,
    })
  );

  return (result.Contents ?? [])
    .filter((item) => item.Key && !item.Key.includes("/videos/"))
    .map((item) => ({
      url: publicUrl(item.Key as string),
      size: item.Size ?? 0,
      modified: item.LastModified?.toISOString() ?? "",
    }))
    .sort((a, b) => b.modified.localeCompare(a.modified));
}