import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { StorefrontApiError } from './errors';
import { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from './session';

/**
 * Extracts the client IP address from incoming Next.js request headers for backend rate limiting.
 */
export function getClientIp(request: NextRequest): string | undefined {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || undefined;
}

export function jsonWithSession(
  data: unknown,
  session: { token: string; isNew: boolean },
  status = 200
) {
  const response = NextResponse.json({ success: true, data }, { status });
  if (session.isNew) {
    response.cookies.set(SESSION_COOKIE_NAME, session.token, SESSION_COOKIE_OPTIONS);
  }
  return response;
}

export function handleBffError(err: unknown) {
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: 'VALIDATION_ERROR',
        message: err.issues[0]?.message || 'Invalid request payload.',
        issues: err.issues,
      },
      { status: 400 }
    );
  }

  if (err instanceof StorefrontApiError) {
    const status = err.status >= 400 && err.status < 600 ? err.status : 502;
    return NextResponse.json(
      {
        success: false,
        error: err.code,
        message: err.message,
      },
      { status }
    );
  }

  const message = err instanceof Error ? err.message : 'Unexpected storefront gateway error.';
  return NextResponse.json(
    {
      success: false,
      error: 'INTERNAL_ERROR',
      message,
    },
    { status: 500 }
  );
}
