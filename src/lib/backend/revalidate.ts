import crypto from 'node:crypto';

export const REVALIDATE_MAX_DRIFT_MS = 5 * 60 * 1000;

export function verifyRevalidateSignature(params: {
  rawBody: string;
  timestamp: string | null;
  signature: string | null;
  secret: string;
  nowMs?: number;
}): { valid: boolean; reason?: string } {
  const { rawBody, timestamp, signature, secret, nowMs = Date.now() } = params;

  if (!secret) {
    return { valid: false, reason: 'REVALIDATE_SECRET_NOT_CONFIGURED' };
  }

  if (!timestamp || !signature) {
    return { valid: false, reason: 'MISSING_SIGNATURE_HEADERS' };
  }

  const parsedTs = Number(timestamp);
  if (!Number.isFinite(parsedTs) || Math.abs(nowMs - parsedTs) > REVALIDATE_MAX_DRIFT_MS) {
    return { valid: false, reason: 'TIMESTAMP_EXPIRED' };
  }

  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');

  const sigBuf = Buffer.from(signature.trim(), 'utf8');
  const expBuf = Buffer.from(expectedHex, 'utf8');

  if (sigBuf.length !== expBuf.length) {
    return { valid: false, reason: 'SIGNATURE_MISMATCH' };
  }

  if (!crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, reason: 'SIGNATURE_MISMATCH' };
  }

  return { valid: true };
}

/**
 * Normalizes backend revalidation paths (e.g. `/products/:slug` -> `/product/:slug`)
 * to match Next.js App Router storefront routes.
 */
export function normalizeRevalidatePaths(paths: string[]): string[] {
  const normalized = new Set<string>(['/', '/shop']);
  for (const raw of paths) {
    if (!raw || typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed.startsWith('/')) continue;
    normalized.add(trimmed);
    if (trimmed.startsWith('/products/')) {
      normalized.add(trimmed.replace(/^\/products\//, '/product/'));
    }
  }
  return Array.from(normalized);
}
