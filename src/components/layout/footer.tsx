import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Leaf } from 'lucide-react';
import { Container } from '@/components/ui/container';

export interface FooterProps {
  supportEmail?: string;
  storeName?: string;
}

export function Footer({
  supportEmail = 'contactus@sanelysia.com',
  storeName = 'SAN ELYSIA',
}: FooterProps = {}) {
  return (
    <footer className="border-t border-[#3D271D]/15 bg-[#F3ECE2]/60 mt-auto">
      <Container className="grid gap-10 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        {/* Col 1: Brand & Philosophy */}
        <div>
          <Link
            href="/"
            aria-label={`${storeName} — Home`}
            className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A3825] rounded-xs"
          >
            <Image
              src="/images/brand/logo.png"
              alt={storeName}
              width={921}
              height={630}
              className="h-20 w-auto object-contain object-left"
            />
          </Link>
          <p className="mt-4 max-w-[280px] text-sm leading-7 text-[#685346]">
            Simple, targeted skincare.
            <br />
            Daily serums and night care made to keep your skin calm and even.
          </p>
          <p className="mt-5 flex items-center gap-2 text-[10px] font-sans font-medium uppercase tracking-[0.13em] text-[#685346]">
            <Leaf size={14} strokeWidth={1.5} className="text-[#C3A27B]" />
            Active ingredients, explained plainly.
          </p>
        </div>

        {/* Col 2: Your Daily Glow */}
        <div>
          <h3 className="font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#3D271D]">
            Your daily glow
          </h3>
          <div className="mt-5 flex flex-col items-start gap-3 text-sm text-[#685346]">
            <Link href="/shop" className="hover:text-[#3D271D] transition-colors">
              Shop all care
            </Link>
            <Link href="/shop?category=bundles" className="hover:text-[#3D271D] transition-colors">
              Value sets
            </Link>
            <Link href="/quiz" className="hover:text-[#3D271D] transition-colors">
              Skin quiz
            </Link>
            <Link href="/benefits" className="hover:text-[#3D271D] transition-colors">
              Daily routine guide
            </Link>
          </div>
        </div>

        {/* Col 3: Education & Editorial */}
        <div>
          <h3 className="font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#3D271D]">
            A little more
          </h3>
          <div className="mt-5 flex flex-col items-start gap-3 text-sm text-[#685346]">
            <Link href="/about" className="hover:text-[#3D271D] transition-colors">
              About &amp; our story
            </Link>
            <Link href="/ingredients" className="hover:text-[#3D271D] transition-colors">
              Our ingredient library
            </Link>
            <Link href="/journal" className="hover:text-[#3D271D] transition-colors">
              The skin journal
            </Link>
            <Link href="/reviews" className="hover:text-[#3D271D] transition-colors">
              Community reviews
            </Link>
            <Link href="/#faq" className="hover:text-[#3D271D] transition-colors">
              Questions & answers
            </Link>
          </div>
        </div>

        {/* Col 4: Support & Contact */}
        <div>
          <h3 className="font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#3D271D]">
            Here for you
          </h3>
          <div className="mt-5 flex flex-col items-start gap-3 text-sm text-[#685346]">
            <a
              href={`mailto:${supportEmail}`}
              className="inline-flex items-center gap-1 hover:text-[#3D271D] transition-colors"
            >
              <span>{supportEmail}</span>
              <ArrowUpRight size={13} />
            </a>
            <Link href="/orders/track" className="hover:text-[#3D271D] transition-colors">
              Track your order
            </Link>
            <Link href="/account" className="hover:text-[#3D271D] transition-colors">
              Account & saved addresses
            </Link>
            <Link href="/cart" className="hover:text-[#3D271D] transition-colors">
              View your bag
            </Link>
            <Link href="/policies" className="hover:text-[#3D271D] transition-colors">
              Delivery & returns
            </Link>
            <p className="text-xs leading-6 text-[#8E7B6F]">
              For routine advice or order inquiries, reach out anytime.
            </p>
          </div>
        </div>
      </Container>

      {/* Sub-footer */}
      <Container className="border-t border-[#3D271D]/15 py-6 text-[10px] leading-6 text-[#8E7B6F] sm:flex sm:justify-between">
        <p>© {new Date().getFullYear()} SAN ELYSIA. All rights reserved.</p>
        <p>Skincare information only — not medical advice.</p>
      </Container>
    </footer>
  );
}
