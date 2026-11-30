import { NextRequest } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { getOrCreateSessionToken } from '@/lib/backend/session';
import { handleBffError, jsonWithSession } from '@/lib/backend/bff';

const cartItemSchema = z.object({
  listingId: z.string().uuid('Invalid listing ID'),
  quantity: z.number().int().min(0).max(20),
  variantId: z.string().uuid().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const body = cartItemSchema.parse(await request.json());
    const session = await getOrCreateSessionToken();
    const cart = await backendClient.updateCartItem(session.token, {
      listingId: body.listingId,
      quantity: body.quantity,
      variantId: body.variantId ?? undefined,
    });
    return jsonWithSession(cart, session);
  } catch (err) {
    return handleBffError(err);
  }
}
