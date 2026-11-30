import { NextRequest, NextResponse } from 'next/server';
import { backendClient } from '@/lib/backend/client';
import { handleBffError } from '@/lib/backend/bff';

export async function GET(request: NextRequest) {
  try {
    const orderNumber = request.nextUrl.searchParams.get('orderNumber')?.trim();
    if (!orderNumber) {
      return NextResponse.json(
        {
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Please provide an order number (e.g. ORD-20261130-XXXXXX).',
        },
        { status: 400 }
      );
    }

    const tracking = await backendClient.trackOrder(orderNumber);
    return NextResponse.json({ success: true, data: tracking });
  } catch (err) {
    return handleBffError(err);
  }
}
