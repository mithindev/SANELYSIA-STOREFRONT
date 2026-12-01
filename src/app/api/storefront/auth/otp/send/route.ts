import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { handleBffError } from '@/lib/backend/bff';

const sendOtpSchema = z
  .object({
    channel: z.enum(['PHONE', 'EMAIL']).optional(),
    phone: z.string().trim().min(8, 'Enter a valid mobile number').max(20).optional(),
    email: z.string().trim().email('Enter a valid email address').max(150).optional(),
    purpose: z.enum(['CHECKOUT', 'ACCOUNT', 'ORDER_TRACKING']).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.phone && !data.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Either phone or email is required.',
      });
    }
  });

export async function POST(request: NextRequest) {
  try {
    const payload = sendOtpSchema.parse(await request.json());
    const result = await backendClient.sendOtp(payload);
    return NextResponse.json(result);
  } catch (err) {
    return handleBffError(err);
  }
}
