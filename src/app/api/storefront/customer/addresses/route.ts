import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { handleBffError } from '@/lib/backend/bff';

const addressSchema = z.object({
  phone: z.string().trim().min(8).max(20),
  name: z.string().trim().min(2).max(100),
  addressLine1: z.string().trim().min(3).max(250),
  addressLine2: z.string().trim().max(250).optional().nullable(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  type: z.enum(['HOME', 'WORK', 'OTHER']).default('HOME'),
  isDefault: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = addressSchema.parse(await request.json());
    const created = await backendClient.saveCustomerAddress(parsed);
    return NextResponse.json({ success: true, data: created });
  } catch (err) {
    return handleBffError(err);
  }
}
