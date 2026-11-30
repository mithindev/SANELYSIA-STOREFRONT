import { NextRequest } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { getOrCreateSessionToken } from '@/lib/backend/session';
import { handleBffError, jsonWithSession } from '@/lib/backend/bff';

const confirmSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
  paymentRef: z.string().trim().optional().nullable(),
  razorpayPaymentId: z.string().trim().optional().nullable(),
  razorpayOrderId: z.string().trim().optional().nullable(),
  razorpaySignature: z.string().trim().optional().nullable(),
  isBuyNow: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = confirmSchema.parse(await request.json());
    const session = await getOrCreateSessionToken();
    const result = await backendClient.confirmCheckout(session.token, parsed);
    return jsonWithSession(result, session);
  } catch (err) {
    return handleBffError(err);
  }
}
