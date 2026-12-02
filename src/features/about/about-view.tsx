import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Leaf, HeartHandshake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Reveal,
  MaskedLine,
  MarkerHighlight,
  StaggerGroup,
  StaggerItem,
  ImageReveal,
  ParallaxFrame,
} from '@/components/motion';
import { BrandButterfly } from '@/components/layout/brand-butterfly';

const BUTTERFLY_PILLARS = [
  { label: 'It represents', value: 'Change' },
  { label: 'It represents', value: 'Patience' },
  { label: 'It represents', value: 'Growth' },
  { label: 'It represents', value: 'Confidence' },
];

const PROMISE_LINES = [
  'It deserves a ritual.',
  'It deserves intention.',
  'It deserves care.',
  'It deserves its own transformation.',
];

export function AboutView() {
  return (
    <div className="bg-[#FAF7F2] text-[#3D271D]">
      {/* ===================================================================== */}
      {/* N°01 — ABOUT SAN ELYSIA (HERO & OPENING)                              */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden border-b border-[#3D271D]/15 py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="caption-rail pointer-events-none absolute left-5 top-0 hidden h-full items-center xl:flex select-none z-10"
        >
          <span
            className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#8E7B6F]/70 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            N°01 — ABOUT SAN ELYSIA
          </span>
        </div>

        <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <Reveal immediate delay={0.02}>
              <p className="flex items-center gap-2.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C3A27B] inline-block" />
                ABOUT SAN ELYSIA
              </p>
            </Reveal>

            <h1 className="relative mt-5 inline-block font-serif text-4xl sm:text-5xl lg:text-[62px] font-medium tracking-[-0.04em] leading-[1.12] text-[#3D271D]">
              <MaskedLine immediate delay={0.06}>
                Where Skin Transforms,
              </MaskedLine>
              <MaskedLine immediate delay={0.14}>
                Confidence{' '}
                <MarkerHighlight immediate delay={0.4} className="italic font-normal text-[#3D271D]">
                  Follows.
                </MarkerHighlight>
              </MaskedLine>
              <BrandButterfly visible className="-top-3 -right-5 hidden sm:block" />
            </h1>

            <Reveal immediate delay={0.2} className="mt-7 space-y-5 max-w-[560px] text-[15px] leading-[1.85] text-[#685346]">
              <p>
                At San Elysia, we believe skincare is more than a routine. It is a journey of
                transformation — one built on patience, consistency, and care.
              </p>
              <p>
                Inspired by the graceful transformation of a butterfly, San Elysia was created for
                those who believe that every stage of their skin deserves attention and intention.
              </p>
              <p>
                Just as a butterfly evolves through different stages before revealing its beauty, we
                believe healthy-looking skin is nurtured over time through consistent care and
                thoughtfully developed formulations.
              </p>
            </Reveal>

            <Reveal immediate delay={0.28} className="mt-8 flex flex-wrap gap-3">
              <a href="#brand-story">
                <Button variant="primary" size="md" className="group inline-flex items-center gap-3">
                  <span>Read the founder story</span>
                  <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </a>
              <Link href="/shop">
                <Button variant="secondary" size="md" className="inline-flex items-center gap-2">
                  <span>Explore the collection</span>
                </Button>
              </Link>
            </Reveal>
          </div>

          <div className="relative mx-2 sm:mx-4">
            <ParallaxFrame offset={10} className="pointer-events-none">
              <div
                aria-hidden="true"
                className="absolute -left-4 -top-4 h-full w-full border border-[#3D271D]/20 rounded-xs"
              />
            </ParallaxFrame>
            <ImageReveal className="relative aspect-[4/3] w-full rounded-sm overflow-hidden bg-[#F3ECE2] border border-[#E7DDD2] shadow-md">
              <Image
                src="/images/brand/philosophy-ritual.jpg"
                alt="San Elysia skincare ritual — thoughtful active formulations"
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 520px"
                className="object-cover"
              />
            </ImageReveal>
            <Reveal delay={0.22} y={10} className="absolute -bottom-5 -right-2 sm:-right-4">
              <span className="block border border-[#3D271D]/20 bg-[#FAF7F2] px-5 py-3 text-[9px] font-sans font-medium uppercase tracking-[0.17em] text-[#3D271D] shadow-sm select-none">
                Transform your routine. Reveal your radiance.
              </span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* N°02 — SKINCARE, WITH INTENTION & OUR SIGNATURE APPROACH              */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden border-b border-[#3D271D]/15 bg-[#F3ECE2]/60 py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="caption-rail pointer-events-none absolute left-5 top-0 hidden h-full items-center xl:flex select-none z-10"
        >
          <span
            className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#8E7B6F]/70 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            N°02 — INTENTION &amp; FORMULATION
          </span>
        </div>

        <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className="border border-[#3D271D]/15 bg-[#FAF7F2] p-8 sm:p-10 rounded-xs">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
              Skincare, With Intention
            </p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#3D271D]">
              Purposeful, elevated, and{' '}
              <span className="italic font-normal">accessible.</span>
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-[#685346]">
              <p className="font-medium text-[#3D271D]">
                Our philosophy is simple: Effective skincare should feel purposeful, elevated, and
                accessible.
              </p>
              <p>
                We bring together carefully selected skincare ingredients and modern formulation
                concepts to create products designed around real skincare concerns.
              </p>
              <p>
                From targeted serums to nourishing night care, every San Elysia product is created
                to make your everyday skincare ritual more meaningful — combining active-focused
                formulations with a sensorial experience you can look forward to.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="border border-[#3D271D]/15 bg-[#FAF7F2] p-8 sm:p-10 rounded-xs">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
              Our Signature Approach
            </p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#3D271D]">
              Thoughtful formulation,{' '}
              <span className="italic font-normal">clear purpose.</span>
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-[#685346]">
              <p>
                We believe good skincare begins with thoughtful formulation. Our signature range
                focuses on high-performance active ingredients selected to complement modern
                skincare routines. Each formulation is developed with a clear purpose, helping you
                build a consistent ritual around your skin&apos;s changing needs.
              </p>
              <p>
                Our range includes targeted formulations featuring ingredients such as Niacinamide,
                Sepiwhite, and other carefully selected actives.
              </p>
              <p>
                Our{' '}
                <Link
                  href="/product/balancing-serum"
                  className="underline underline-offset-4 text-[#3D271D] hover:text-[#5A3825] font-medium"
                >
                  12% Niacinamide Serum
                </Link>{' '}
                reflects our commitment to focused, active-led skincare, while our{' '}
                <Link
                  href="/product/sepiwhite-serum"
                  className="underline underline-offset-4 text-[#3D271D] hover:text-[#5A3825] font-medium"
                >
                  Sepiwhite Serum
                </Link>{' '}
                and{' '}
                <Link
                  href="/product/night-cream"
                  className="underline underline-offset-4 text-[#3D271D] hover:text-[#5A3825] font-medium"
                >
                  Night Cream
                </Link>{' '}
                form an integral part of the San Elysia experience.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* N°03 — INSPIRED BY TRANSFORMATION & OUR PROMISE                       */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden border-b border-[#3D271D]/15 bg-[#FAF7F2] py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="caption-rail pointer-events-none absolute left-5 top-0 hidden h-full items-center xl:flex select-none z-10"
        >
          <span
            className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#8E7B6F]/70 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            N°03 — TRANSFORMATION &amp; PROMISE
          </span>
        </div>

        <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16">
          <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            {/* Butterfly Emblem & 4 Pillars */}
            <Reveal className="flex flex-col items-center text-center border border-[#3D271D]/15 bg-[#F3ECE2]/50 p-8 sm:p-10 rounded-xs">
              <div className="relative h-28 w-28 sm:h-32 sm:w-32">
                <Image
                  src="/images/brand/san-elysia-symbol-gold.png"
                  alt="San Elysia Butterfly Emblem"
                  fill
                  sizes="128px"
                  className="object-contain"
                />
              </div>
              <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
                The butterfly is more than our symbol
              </p>
              <StaggerGroup className="mt-6 grid w-full grid-cols-2 gap-3 text-left">
                {BUTTERFLY_PILLARS.map((pillar) => (
                  <StaggerItem
                    key={pillar.value}
                    className="border border-[#3D271D]/15 bg-[#FAF7F2] px-4 py-3 rounded-xs"
                  >
                    <p className="text-[9px] uppercase tracking-[0.18em] text-[#8E7B6F]">
                      {pillar.label}
                    </p>
                    <p className="mt-1 font-serif text-xl text-[#3D271D]">{pillar.value}</p>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </Reveal>

            {/* Inspired by Transformation + Our Promise */}
            <div className="space-y-10">
              <Reveal>
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
                  Inspired by Transformation
                </p>
                <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.18] text-[#3D271D]">
                  Revealing what has been{' '}
                  <span className="italic font-normal">there all along.</span>
                </h2>
                <div className="mt-5 space-y-4 text-sm leading-7 text-[#685346]">
                  <p>
                    Skincare doesn&apos;t transform overnight. It is a process — one that asks for
                    consistency, patience, and care. San Elysia is created to be part of that
                    process, accompanying you from the first step of your routine to the moments
                    when you begin to feel more confident in your skin.
                  </p>
                  <p className="font-serif text-xl sm:text-2xl text-[#3D271D] leading-snug pt-1">
                    Because transformation isn&apos;t about becoming someone else.
                    <br />
                    <span className="italic">
                      It&apos;s about revealing what has been there all along.
                    </span>
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.12} className="border-t border-[#3D271D]/15 pt-8">
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
                  Our Promise
                </p>
                <p className="mt-4 text-sm leading-7 text-[#685346]">
                  We believe you shouldn&apos;t have to choose between beautiful skincare and
                  purposeful skincare. Every San Elysia product is created with attention to
                  formulation, ingredients, experience, and the evolving needs of today&apos;s
                  skincare users. Because your skin deserves more than another product on a shelf.
                </p>

                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {PROMISE_LINES.map((line) => (
                    <li
                      key={line}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#3D271D]"
                    >
                      <Leaf size={14} className="text-[#C3A27B] shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-6 font-serif text-xl text-[#3D271D]">
                  Welcome to San Elysia. Transform your routine. Reveal your radiance.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* N°04 — THE STORY BEHIND SAN ELYSIA                                    */}
      {/* ===================================================================== */}
      <section
        id="brand-story"
        className="relative overflow-hidden bg-[#F3ECE2]/70 py-16 lg:py-24 scroll-mt-20"
      >
        <div
          aria-hidden="true"
          className="caption-rail pointer-events-none absolute left-5 top-0 hidden h-full items-center xl:flex select-none z-10"
        >
          <span
            className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#8E7B6F]/70 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            N°04 — THE STORY BEHIND SAN ELYSIA
          </span>
        </div>

        <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16">
          <Reveal className="max-w-3xl">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
              Brand Story
            </p>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl font-medium tracking-[-0.04em] leading-[1.14] text-[#3D271D]">
              The Story Behind{' '}
              <MarkerHighlight className="italic font-normal text-[#3D271D]">
                San Elysia
              </MarkerHighlight>
            </h2>
            <p className="mt-4 font-serif text-xl sm:text-2xl text-[#5A3825]">
              Every beautiful journey begins with a dream — sometimes an unexpected one.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 items-start">
            {/* Founder Narrative */}
            <Reveal className="space-y-5 text-[15px] leading-[1.85] text-[#685346]">
              <p>
                San Elysia began with the dream of a young woman who simply wanted to create
                something of her own. She had the desire to build something meaningful, but one
                question stood before her:{' '}
                <span className="italic text-[#3D271D]">
                  “What should I start, and where should I begin?”
                </span>
              </p>
              <p>
                With courage in her heart, she ventured into several businesses, hoping to find the
                one that would become her purpose. But nothing seemed to work. The constant struggles
                brought stress, disappointment, and emotional exhaustion.
              </p>
              <p>
                During this difficult chapter of her life, her skin began to suffer too. Pimples and
                acne appeared one after another, leaving behind stubborn marks. Gradually, she began
                losing the confidence to face people. The woman who once dreamed of building
                something of her own started feeling completely broken.
              </p>
              <p className="font-serif text-xl text-[#3D271D] border-l-2 border-[#C3A27B] pl-5 py-1">
                But sometimes, our lowest moments become the beginning of something beautiful.
              </p>
              <p>
                Determined to find a solution for her own skin, she began researching skincare
                ingredients, formulations, and remedies. After countless trials, she finally
                developed skincare products that worked beautifully for her skin. Slowly, her skin
                began to improve — and with it, something even more important returned:{' '}
                <strong className="font-medium text-[#3D271D]">her confidence.</strong>
              </p>
              <p>
                She started sharing her products with her neighbours and friends. Their positive
                experiences and visible results encouraged her to continue. Soon, the demand for
                her products began to grow.
              </p>
              <p>
                But there was another challenge. The cost of raw materials became difficult to
                manage, and for a moment, she thought about giving up on the dream she had worked so
                hard to build.
              </p>
              <p>
                Then, unexpectedly, a helping hand reached out. That hand belonged to her friend and
                future partner,{' '}
                <strong className="font-medium text-[#3D271D]">Thanisha Venkatesh</strong>.
                Together, they joined hands, shared the same vision, conducted extensive research,
                refined their formulations, and turned a once-unexpected dream into reality.
              </p>
              <p className="font-medium text-[#3D271D]">And that is how San Elysia was born.</p>
            </Reveal>

            {/* Right Column: Founders, More Than Skincare, Meaning */}
            <div className="space-y-6">
              <Reveal delay={0.1} className="border border-[#3D271D]/15 bg-[#FAF7F2] p-7 sm:p-8 rounded-xs">
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#685346]">
                  <HeartHandshake size={16} className="text-[#C3A27B]" />
                  <span>More Than Skincare</span>
                </div>
                <p className="mt-4 text-sm leading-7 text-[#685346]">
                  San Elysia is not simply a skincare brand. It is a story of resilience,
                  friendship, self-belief, and transformation. Our greatest motivation is to create
                  skincare that helps people care for their skin while rediscovering the confidence
                  they may have lost along the way.
                </p>
                <p className="mt-3 text-sm leading-7 text-[#3D271D] font-medium">
                  Because we believe that skincare is not only about how your skin looks. It is
                  about how you feel when you look in the mirror.
                </p>

                <div className="mt-6 grid gap-4 border-t border-[#3D271D]/15 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="font-serif text-xl text-[#3D271D]">Saniya Praise</p>
                    <p className="mt-1 text-xs leading-6 text-[#685346]">
                      Founder — whose personal journey became the inspiration behind the brand.
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-xl text-[#3D271D]">Thanisha Venkatesh</p>
                    <p className="mt-1 text-xs leading-6 text-[#685346]">
                      Partner — the friend who reached out when the dream needed a helping hand.
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-xs leading-6 text-[#685346]">
                  Together, they built San Elysia with one purpose — to make every customer feel
                  valued, confident, and beautiful in their own skin.
                </p>
              </Reveal>

              <Reveal delay={0.16} className="border border-[#3D271D]/20 bg-[#3D271D] text-[#FAF7F2] p-7 sm:p-8 rounded-xs shadow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F5D5B8]">
                  The Meaning Behind San Elysia
                </p>
                <div className="mt-5 space-y-3 text-sm leading-7 text-[#FAF7F2]/90">
                  <p>
                    <strong className="font-serif text-lg text-[#F5D5B8]">“San”</strong> represents{' '}
                    <strong className="text-white font-medium">Saniya</strong>, the founder who
                    began this journey.
                  </p>
                  <p>
                    <strong className="font-serif text-lg text-[#F5D5B8]">“Elysia”</strong> is
                    inspired by <strong className="text-white font-medium">Elysium</strong>, a word
                    associated with a heavenly or blissful place in Greek mythology.
                  </p>
                  <p className="pt-1">
                    Together, San Elysia represents our vision of heavenly beauty, self-care, and
                    confidence.
                  </p>
                </div>

                <div className="mt-6 border-t border-[#FAF7F2]/20 pt-5 space-y-3 text-xs sm:text-sm leading-7 text-[#FAF7F2]/90">
                  <p>
                    At San Elysia, every customer is more than a customer. You are our{' '}
                    <span className="text-[#F5D5B8] font-medium">
                      Queen, King, Princess, or Prince
                    </span>{' '}
                    — and you deserve skincare created with care, purpose, and love.
                  </p>
                  <p className="italic text-[#FAF7F2]/80">
                    From a broken dream to a beautiful beginning. From lost confidence to renewed
                    confidence. From one girl&apos;s dream to a skincare journey shared with you.
                  </p>
                  <p className="font-serif text-lg text-[#F5D5B8] pt-1">
                    Welcome to San Elysia.
                    <br />
                    Your skin. Your confidence. Your beauty. Your journey.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Closing CTA Band */}
          <Reveal delay={0.1} className="mt-14 border-t border-[#3D271D]/15 pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
                BEGIN YOUR RITUAL
              </p>
              <p className="mt-2 font-serif text-2xl sm:text-3xl text-[#3D271D]">
                Ready to discover what fits your skin best?
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/shop">
                <Button variant="primary" size="md" className="group inline-flex items-center gap-2">
                  <span>Shop all formulations</span>
                  <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Button>
              </Link>
              <Link href="/quiz">
                <Button variant="secondary" size="md">
                  <span>Take the skin quiz</span>
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
