import { NextRequest } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { getOrCreateSessionToken } from '@/lib/backend/session';
import { handleBffError, jsonWithSession } from '@/lib/backend/bff';

const couponSchema = z.object({
  code: z.string().trim().min(1, 'Please enter a promo code').max(50),
});

export async function POST(request: NextRequest) {
  try {
    const { code } = couponSchema.parse(await request.json());
    const session = await getOrCreateSessionToken();
    const cart = await backendClient.applyCoupon(session.token, code);
    return jsonWithSession(cart, session);
  } catch (err) {
    return handleBffError(err);
  }
}

export async function DELETE() {
  try {
    const session = await getOrCreateSessionToken();
    const cart = await backendClient.removeCoupon(session.token);
    return jsonWithSession(cart, session);
  } catch (err) {
    return handleBffError(err);
  }
}
