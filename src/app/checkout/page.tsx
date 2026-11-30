import type { Metadata } from 'next';
import { CheckoutView } from '@/features/checkout/checkout-view';

export const metadata: Metadata = {
  title: 'Secure Checkout',
  description: 'Complete your SAN ELYSIA skincare order with insured delivery across India.',
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
