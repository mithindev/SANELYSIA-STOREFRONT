import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { handleBffError } from '@/lib/backend/bff';

const trackOrdersOtpSchema = z
  .object({
    channel: z.enum(['PHONE', 'EMAIL']).optional(),
    phone: z.string().trim().min(8).max(20).optional(),
    email: z.string().trim().email('Enter a valid email address').max(150).optional(),
    otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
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
    const payload = trackOrdersOtpSchema.parse(await request.json());
    const data = await backendClient.trackOrdersWithOtp(payload);
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return handleBffError(err);
  }
}
