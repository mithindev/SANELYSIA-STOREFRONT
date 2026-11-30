import type { Metadata } from 'next';
import { OrderTrackView } from '@/features/orders/order-track-view';

export const metadata: Metadata = {
  title: 'Track Your Order',
  description: 'Check live fulfillment and shipment updates for your SAN ELYSIA order.',
};

interface TrackOrderPageProps {
  searchParams: Promise<{ orderNumber?: string }>;
}

export default async function TrackOrderPage({ searchParams }: TrackOrderPageProps) {
  const { orderNumber = '' } = await searchParams;
  return <OrderTrackView initialOrderNumber={orderNumber} />;
}
