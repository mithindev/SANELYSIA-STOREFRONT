import type { Metadata } from 'next';
import { AboutView } from '@/features/about/about-view';

export const metadata: Metadata = {
  title: 'About & Our Story',
  description:
    'Where Skin Transforms, Confidence Follows. Discover the San Elysia philosophy, butterfly transformation ethos, and founder story of Saniya Praise and Thanisha Venkatesh.',
};

export default function AboutPage() {
  return <AboutView />;
}
