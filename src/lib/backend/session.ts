import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE_NAME = 'san_elysia_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface ResolvedSession {
  token: string;
  isNew: boolean;
}

export function generateSessionToken(): string {
  return `ses_${crypto.randomUUID()}`;
}

/**
 * Reads an existing shopper session token from the request cookies or mints a new `ses_<uuid>` token.
 */
export async function getOrCreateSessionToken(): Promise<ResolvedSession> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(SESSION_COOKIE_NAME)?.value?.trim();
  if (existing && existing.length >= 8) {
    return { token: existing, isNew: false };
  }
  return { token: generateSessionToken(), isNew: true };
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_MAX_AGE_SECONDS,
};
