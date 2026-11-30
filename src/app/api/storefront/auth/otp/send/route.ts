import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { backendClient } from '@/lib/backend/client';
import { handleBffError } from '@/lib/backend/bff';

const sendOtpSchema = z.object({
  phone: z.string().trim().min(8, 'Enter a valid mobile number').max(20),
});

export async function POST(request: NextRequest) {
  try {
    const { phone } = sendOtpSchema.parse(await request.json());
    const result = await backendClient.sendOtp(phone);
    return NextResponse.json(result);
  } catch (err) {
    return handleBffError(err);
  }
}
