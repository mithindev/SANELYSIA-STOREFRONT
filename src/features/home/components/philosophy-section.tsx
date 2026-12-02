import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Sprout, Droplets, Heart } from 'lucide-react';
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  ImageReveal,
  MarkerHighlight,
  ParallaxFrame,
} from '@/components/motion';

export function PhilosophySection() {
  return (
    <section id="philosophy" className="relative overflow-hidden border-b border-[#3D271D]/15 bg-[#F3ECE2]/70 py-20 lg:py-24">
      {/* Outer Left Edge Vertical Caption Rail */}
      <div
        aria-hidden="true"
        className="caption-rail pointer-events-none absolute left-5 top-0 hidden h-full items-center xl:flex select-none z-10"
      >
        <span
          className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#8E7B6F]/70 whitespace-nowrap"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          N°03 — CARE WITH INTENTION
        </span>
      </div>

      <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        {/* Left: Offset Framed Image */}
        <div className="relative mx-3">
          <ParallaxFrame offset={10} className="pointer-events-none">
            <div
              aria-hidden="true"
              className="absolute -left-4 -top-4 h-full w-full border border-[#3D271D]/20 rounded-xs"
            />
          </ParallaxFrame>
          <ImageReveal className="relative aspect-[3/2] w-full rounded-sm overflow-hidden bg-[#FAF7F2] border border-[#E7DDD2] shadow-md">
            <Image
              src="/images/brand/philosophy-ritual.jpg"
              alt="Woman applying SAN ELYSIA LumiVita C Advanced Brightening Serum alongside the 30 ml bottle and fresh citrus"
              fill
              sizes="(max-width: 1024px) 90vw, 500px"
              className="object-cover"
            />
          </ImageReveal>
          <Reveal delay={0.22} y={10} className="absolute -bottom-5 -right-3">
            <span className="block border border-[#3D271D]/20 bg-[#FAF7F2] px-5 py-3 text-[9px] font-sans font-medium uppercase tracking-[0.17em] text-[#3D271D] shadow-sm select-none">
              Change · Patience · Growth · Confidence
            </span>
          </Reveal>
        </div>

        {/* Right: Editorial Story */}
        <div>
          <Reveal>
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
              About San Elysia · Skincare, With Intention
            </p>
            <h2 className="mt-5 font-serif text-4xl lg:text-5xl font-medium tracking-[-0.045em] leading-[1.15] text-[#3D271D]">
              Where skin transforms,
              <br />
              confidence{' '}
              <MarkerHighlight className="italic font-normal text-[#3D271D]">
                follows.
              </MarkerHighlight>
            </h2>
            <p className="mt-6 max-w-[510px] text-sm leading-7 text-[#685346]">
              Inspired by the graceful transformation of a butterfly, SAN ELYSIA pairs focused
              actives—from our 12% Niacinamide Serum to Sepiwhite™ and Night Cream—with patience,
              consistency, and care. Founded by Saniya Praise and Thanisha Venkatesh to help you
              reveal the confidence that has been there all along.
            </p>
          </Reveal>

          <StaggerGroup className="mt-8 grid grid-cols-3 border-y border-[#3D271D]/20 py-5">
            <StaggerItem>
              <Sprout size={23} strokeWidth={1.3} className="text-[#3D271D]" />
              <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.14em] text-[#3D271D]">
                Patience &amp; growth
              </p>
            </StaggerItem>
            <StaggerItem className="border-x border-[#3D271D]/20 pl-5">
              <Droplets size={23} strokeWidth={1.3} className="text-[#3D271D]" />
              <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.14em] text-[#3D271D]">
                Active-led care
              </p>
            </StaggerItem>
            <StaggerItem className="pl-5">
              <Heart size={23} strokeWidth={1.3} className="text-[#3D271D]" />
              <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.14em] text-[#3D271D]">
                Built on confidence
              </p>
            </StaggerItem>
          </StaggerGroup>

          <Reveal delay={0.15} className="mt-6 flex flex-wrap items-center gap-6">
            <Link
              href="/about"
              className="group inline-flex min-h-11 items-center gap-2 border-b border-[#3D271D] py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D271D] transition-colors hover:text-[#5A3825]"
            >
              <span>Read our story</span>
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/ingredients"
              className="group inline-flex min-h-11 items-center gap-2 border-b border-[#3D271D]/30 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#685346] transition-colors hover:border-[#3D271D] hover:text-[#3D271D]"
            >
              <span>Discover what goes in</span>
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
