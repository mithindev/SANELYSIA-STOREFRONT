import { NextRequest } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { getOrCreateSessionToken } from '@/lib/backend/session';
import { getClientIp, handleBffError, jsonWithSession } from '@/lib/backend/bff';

const verifyOtpSchema = z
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
    const payload = verifyOtpSchema.parse(await request.json());
    const session = await getOrCreateSessionToken();
    const forwardedFor = getClientIp(request);
    const result = await backendClient.verifyOtp(session.token, payload, { forwardedFor });
    return jsonWithSession(result, session);
  } catch (err) {
    return handleBffError(err);
  }
}
