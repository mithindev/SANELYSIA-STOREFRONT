import { NextRequest } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { getOrCreateSessionToken } from '@/lib/backend/session';
import { getClientIp, handleBffError, jsonWithSession } from '@/lib/backend/bff';

const initiateSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  customerPhone: z.string().trim().min(8, 'Enter a valid mobile number').max(20),
  customerEmail: z.string().trim().email('Enter a valid email address').optional().or(z.literal('')),
  addressLine1: z.string().trim().min(3, 'Street address is required').max(250),
  addressLine2: z.string().trim().max(250).optional(),
  city: z.string().trim().min(2, 'City is required').max(100),
  state: z.string().trim().min(2, 'State is required').max(100),
  country: z.string().trim().min(2).max(100).default('India'),
  pincode: z.string().trim().min(4, 'PIN / Postal code is required').max(12),
  paymentMethod: z.enum(['ONLINE', 'COD']).default('ONLINE'),
  customerNotes: z.string().trim().max(500).optional(),
  addressId: z.string().uuid().optional().nullable(),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
  verificationToken: z.string().trim().min(10).max(1024).optional().nullable(),
  buyNowItem: z
    .object({
      listingId: z.string().uuid(),
      variantId: z.string().uuid().optional().nullable(),
      quantity: z.number().int().min(1).max(20),
    })
    .optional()
    .nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = initiateSchema.parse(await request.json());
    const session = await getOrCreateSessionToken();
    const forwardedFor = getClientIp(request);
    const result = await backendClient.initiateCheckout(
      session.token,
      {
        ...parsed,
        customerEmail: parsed.customerEmail || undefined,
        verificationToken: parsed.verificationToken || undefined,
      },
      { forwardedFor }
    );
    return jsonWithSession(result, session);
  } catch (err) {
    return handleBffError(err);
  }
}
