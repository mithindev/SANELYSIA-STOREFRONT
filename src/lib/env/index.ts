import { z } from 'zod';

const isProduction = process.env.NODE_ENV === 'production';
const allowLocalInProd = process.env.NEXT_PUBLIC_ALLOW_LOCAL_API === 'true';

function isLocalhostHost(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname === '::1'
  );
}

function resolveApiUrl(): string {
  const raw = process.env.NEXT_PUBLIC_STOREFRONT_API_URL?.trim();
  if (!raw) {
    if (isProduction) {
      throw new Error(
        '[Config Error] NEXT_PUBLIC_STOREFRONT_API_URL is required in production. Refusing to fall back to localhost.'
      );
    }
    return 'http://localhost:3009';
  }
  const parsed = new URL(raw);
  if (isProduction && !allowLocalInProd) {
    if (isLocalhostHost(parsed.hostname)) {
      throw new Error(
        '[Config Error] NEXT_PUBLIC_STOREFRONT_API_URL cannot point to localhost/127.0.0.1 in production.'
      );
    }
    if (parsed.protocol !== 'https:') {
      throw new Error(
        '[Config Error] NEXT_PUBLIC_STOREFRONT_API_URL must use https:// in production.'
      );
    }
  }
  return raw.replace(/\/+$/, '').replace(/\/api\/v1\/storefront$/i, '');
}

function resolvePublishableKey(): string {
  const raw = process.env.NEXT_PUBLIC_STOREFRONT_KEY?.trim();
  if (!raw) {
    if (isProduction) {
      throw new Error(
        '[Config Error] NEXT_PUBLIC_STOREFRONT_KEY is required in production.'
      );
    }
    return 'pk_test_sanelysia_storefront_live';
  }
  return raw;
}

const envSchema = z.object({
  NEXT_PUBLIC_STOREFRONT_API_URL: z.string().url(),
  NEXT_PUBLIC_STOREFRONT_KEY: z.string().min(1),
  NEXT_PUBLIC_TENANT_ID: z.string().default('sanelysia'),
});

export const env = envSchema.parse({
  NEXT_PUBLIC_STOREFRONT_API_URL: resolveApiUrl(),
  NEXT_PUBLIC_STOREFRONT_KEY: resolvePublishableKey(),
  NEXT_PUBLIC_TENANT_ID: process.env.NEXT_PUBLIC_TENANT_ID || 'sanelysia',
});

export function getServerRevalidateSecret(): string {
  const secret = process.env.STOREFRONT_REVALIDATE_SECRET?.trim();
  if (secret) return secret;
  if (isProduction) return '';
  return 'sanelysia_dev_revalidate_secret';
}
