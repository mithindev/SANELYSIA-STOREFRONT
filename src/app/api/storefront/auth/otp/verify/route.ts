import { NextRequest } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { getOrCreateSessionToken } from '@/lib/backend/session';
import { handleBffError, jsonWithSession } from '@/lib/backend/bff';

const verifyOtpSchema = z.object({
  phone: z.string().trim().min(8).max(20),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

export async function POST(request: NextRequest) {
  try {
    const { phone, otp } = verifyOtpSchema.parse(await request.json());
    const session = await getOrCreateSessionToken();
    const result = await backendClient.verifyOtp(session.token, phone, otp);
    return jsonWithSession(result, session);
  } catch (err) {
    return handleBffError(err);
  }
}
