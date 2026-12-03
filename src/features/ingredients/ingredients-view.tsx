import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Leaf } from 'lucide-react';
import { ingredients } from '@/data/ingredients';
import {
  Reveal,
  MaskedLine,
  MarkerHighlight,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion';

export function IngredientsView() {
  return (
    <>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#3D271D]/15 bg-[#F3ECE2]/60 py-14 lg:py-20">
        {/* Outer Left Edge Vertical Caption Rail */}
        <div
          aria-hidden="true"
          className="caption-rail pointer-events-none absolute left-5 top-0 hidden h-full items-center xl:flex select-none z-10"
        >
          <span
            className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#8E7B6F]/70 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            N°01 — THE FORMULA
          </span>
        </div>

        <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 grid items-center gap-10 lg:grid-cols-[0.95fr_1.15fr] lg:gap-12">
          <div>
            <Reveal immediate>
              <p className="flex items-center gap-2.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C3A27B] inline-block" />
                KNOW WHAT GOES IN. FEEL GOOD ABOUT IT.
              </p>
            </Reveal>
            <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.045em] leading-[1.1] text-[#3D271D]">
              <MaskedLine immediate delay={0.05}>
                A little nature.
              </MaskedLine>
              <MaskedLine immediate delay={0.14}>
                <MarkerHighlight immediate delay={0.38} className="italic font-normal text-[#3D271D]">
                  A lot of intention.
                </MarkerHighlight>
              </MaskedLine>
            </h1>
            <Reveal immediate delay={0.2}>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-[#685346]">
                Every active ingredient and plant extract has a clear job. Here is what goes into our
                products — and what each ingredient actually does.
              </p>
            </Reveal>
          </div>

          <Reveal immediate delay={0.12} y={16} className="relative flex items-center justify-center">
            {/* Soft sunlit radial halo & subtle editorial arch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 inset-y-2 rounded-t-full bg-gradient-to-b from-[#FAF7F2]/85 via-[#FAF7F2]/40 to-transparent border-t border-x border-[#3D271D]/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 68% 60% at 50% 56%, rgba(245, 213, 184, 0.38), transparent 72%)',
              }}
            />

            <div className="relative w-full max-w-[600px] aspect-[3/2] px-2 pt-3 pb-5">
              <Image
                src="/images/products/formula-lineup-cutout.png"
                alt="SAN ELYSIA four-serum collection — Balancing Serum, LumiVitaC, SepiWhite, and Clear Tone on travertine plinths"
                fill
                priority
                sizes="(max-width: 1024px) 95vw, 600px"
                className="object-contain drop-shadow-[0_20px_24px_rgba(61,39,29,0.14)]"
              />
            </div>

            <div className="absolute -bottom-1 right-2 sm:right-6">
              <span className="block border border-[#3D271D]/15 bg-[#FAF7F2]/95 backdrop-blur-xs px-4 py-2 text-[9px] font-sans font-medium uppercase tracking-[0.17em] text-[#3D271D] shadow-xs select-none">
                4 Targeted Serums · 30 ml Each
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Directory Section */}
      <section className="py-16 lg:py-20 bg-[#FAF7F2]">
        <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
                  THE INGREDIENT DIRECTORY
                </p>
                <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[#3D271D]">
                  What’s inside, explained simply.
                </h2>
              </div>
              <Link
                href="/benefits"
                className="group inline-flex min-h-11 items-center gap-2 border-b border-[#3D271D]/30 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D271D] hover:border-[#3D271D]"
              >
                <span>Explore daily routine guide</span>
                <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </Reveal>

          {/* List */}
          <StaggerGroup stagger={0.05} className="border-t border-[#3D271D]/20 divide-y divide-[#3D271D]/20">
            {ingredients.map((ing, index) => (
              <StaggerItem key={ing.slug} y={12}>
                <Link
                  href={`/ingredients/${ing.slug}`}
                  className="group grid gap-4 py-8 sm:grid-cols-[.1fr_.8fr_1fr_.1fr] sm:items-center hover:bg-[#F3ECE2]/40 px-3 transition-colors rounded-xs"
                >
                  <span className="font-mono text-xs text-[#8E7B6F]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl text-[#3D271D] group-hover:text-[#5A3825] group-hover:italic transition-colors">
                      {ing.name}
                    </h3>
                    <p className="mt-1.5 text-[9px] uppercase tracking-[0.14em] text-[#8E7B6F]">
                      {ing.annotation}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-[#685346]">{ing.benefit}</p>
                  <ArrowUpRight
                    size={20}
                    strokeWidth={1.25}
                    className="hidden justify-self-end text-[#3D271D] group-hover:translate-x-1 transition-transform sm:block"
                  />
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Transparency Disclaimer */}
          <div className="mt-12 flex items-start gap-4 border border-[#3D271D]/20 bg-[#F3ECE2]/80 p-6 rounded-xs">
            <Leaf size={22} strokeWidth={1.3} className="shrink-0 text-[#C3A27B] mt-0.5" />
            <p className="text-xs leading-relaxed text-[#685346]">
              Natural does not automatically mean suitable for everyone. Always check complete product
              packaging, patch test active serums before use, and consult a medical professional if you
              have persistent inflammatory concerns. Our ingredient guides are educational, not medical
              advice.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
