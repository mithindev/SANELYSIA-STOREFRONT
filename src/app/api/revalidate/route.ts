import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getServerRevalidateSecret } from '@/lib/env';
import { normalizeRevalidatePaths, verifyRevalidateSignature } from '@/lib/backend/revalidate';

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const timestamp = request.headers.get('x-revalidate-timestamp');
  const signature = request.headers.get('x-revalidate-signature');
  const secret = getServerRevalidateSecret();

  if (!secret && process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { success: false, error: 'REVALIDATE_SECRET_NOT_CONFIGURED' },
      { status: 500 }
    );
  }

  const verification = verifyRevalidateSignature({
    rawBody,
    timestamp,
    signature,
    secret,
  });

  if (!verification.valid) {
    return NextResponse.json(
      { success: false, error: verification.reason || 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  let payload: { event?: string; paths?: string[]; tags?: string[] } = {};
  try {
    payload = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return NextResponse.json(
      { success: false, error: 'INVALID_JSON' },
      { status: 400 }
    );
  }

  const tags = Array.isArray(payload.tags) ? payload.tags : [];
  for (const tag of tags) {
    if (typeof tag === 'string' && tag.trim()) {
      revalidateTag(tag.trim(), 'max');
    }
  }

  const paths = normalizeRevalidatePaths(Array.isArray(payload.paths) ? payload.paths : []);
  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({
    success: true,
    revalidated: { tags, paths },
  });
}
