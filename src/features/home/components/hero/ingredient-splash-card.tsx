'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import type { HeroIngredientCardSpec } from '../../data/hero-stage-data';
import { IngredientVisual } from './ingredient-visual';

/**
 * Desktop slot positions: four quadrant corners around the centred bottle.
 * Cards burst outward from the bottle centre, then settle into their slot.
 * The x/y burstFrom values define the spring's initial displacement
 * (positive = from that direction), so they radiate outward.
 */
const DESKTOP_CALLOUT_SLOTS = [
  {
    // Top-left quadrant
    positionClass: 'lg:left-[2%] lg:top-[6%]',
    align: 'right' as const,
    burstFrom: { x: 56, y: 32 },
  },
  {
    // Top-right quadrant
    positionClass: 'lg:right-[2%] lg:top-[6%]',
    align: 'left' as const,
    burstFrom: { x: -56, y: 32 },
  },
  {
    // Bottom-left quadrant
    positionClass: 'lg:left-[2%] lg:bottom-[22%]',
    align: 'right' as const,
    burstFrom: { x: 60, y: -28 },
  },
  {
    // Bottom-right quadrant
    positionClass: 'lg:right-[2%] lg:bottom-[22%]',
    align: 'left' as const,
    burstFrom: { x: -60, y: -28 },
  },
] as const;

interface IngredientSplashCardProps {
  ingredient: HeroIngredientCardSpec;
  index: number;
  reducedMotion: boolean;
  isDesktop: boolean;
}

/**
 * Apple-grade frosted glass ingredient reveal card.
 *
 * Desktop: Positioned at four quadrant corners around the spotlighted bottle.
 *   Each card has a prominent botanical/active macro circle, ingredient name,
 *   concentration badge, action tag, and one-line benefit.
 *   Hairline leader dot connects to the composition.
 *
 * Mobile: Structured clean grid below the bottle caption — no absolute positioning.
 */
export function IngredientSplashCard({
  ingredient,
  index,
  reducedMotion,
  isDesktop,
}: IngredientSplashCardProps) {
  const slot = DESKTOP_CALLOUT_SLOTS[index] ?? DESKTOP_CALLOUT_SLOTS[0];
  const isRightAligned = slot.align === 'right';

  return (
    <motion.div
      initial={
        reducedMotion
          ? { opacity: 0 }
          : isDesktop
            ? {
                opacity: 0,
                x: slot.burstFrom.x,
                y: slot.burstFrom.y,
                scale: 0.88,
                filter: 'blur(4px)',
              }
            : {
                opacity: 0,
                y: 12,
              }
      }
      animate={
        reducedMotion
          ? { opacity: 1 }
          : {
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
            }
      }
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: 0.14 } }
          : {
              opacity: 0,
              scale: 0.9,
              filter: 'blur(3px)',
              transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
            }
      }
      transition={{
        type: 'spring',
        stiffness: 310,
        damping: 28,
        mass: 0.78,
        delay: reducedMotion ? 0 : 0.04 + index * 0.055,
        filter: { duration: 0.3, ease: 'easeOut' },
      }}
      className={`lg:pointer-events-auto lg:absolute ${slot.positionClass} z-30`}
    >
      <Link
        href={`/ingredients/${ingredient.ingredientSlug}`}
        aria-label={`${ingredient.name}${ingredient.concentration ? ` ${ingredient.concentration}` : ''} — ${ingredient.actionTag}`}
        className={`group flex items-center gap-2.5 rounded-2xl py-2 px-2.5 transition-all duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A3825] focus-visible:ring-offset-2 ${
          isRightAligned ? 'lg:flex-row-reverse lg:text-right' : 'flex-row text-left'
        }`}
        style={{
          // Frosted glass card — matches the reference image aesthetic
          background: 'rgba(250, 247, 242, 0.70)',
          backdropFilter: 'blur(14px) saturate(1.4)',
          WebkitBackdropFilter: 'blur(14px) saturate(1.4)',
          boxShadow: `0 4px 24px rgba(61, 39, 29, 0.10), 0 1px 4px rgba(61, 39, 29, 0.08), inset 0 1px 0 rgba(255,255,255,0.65)`,
          border: `1px solid rgba(255,255,255,0.72)`,
          maxWidth: 192,
        }}
      >
        {/* Prominent botanical macro circle — the star of the card */}
        <span
          className="relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-full shadow-[0_4px_14px_rgba(61,39,29,0.14)] transition-transform duration-300 group-hover:scale-110"
          style={{
            border: `2px solid ${ingredient.accentHex}55`,
            boxShadow: `0 0 0 3px rgba(255,255,255,0.65), 0 4px 14px rgba(61,39,29,0.14)`,
          }}
        >
          <IngredientVisual ingredient={ingredient} />
        </span>

        {/* Typography + action tag + benefit */}
        <div className="min-w-0 flex-1">
          {/* Ingredient name + concentration */}
          <p
            className={`font-serif text-[14px] font-medium leading-tight text-[#2C1A11] ${
              isRightAligned ? 'lg:text-right' : ''
            }`}
          >
            {ingredient.name}
            {ingredient.concentration && (
              <span className="ml-1 font-sans text-[10px] font-semibold tracking-widest"
                style={{ color: ingredient.accentHex }}>
                {ingredient.concentration}
              </span>
            )}
          </p>

          {/* Action tag pill */}
          <p
            className={`mt-0.5 text-[8.5px] font-bold uppercase tracking-[0.16em] ${
              isRightAligned ? 'lg:text-right' : ''
            }`}
            style={{ color: ingredient.accentHex }}
          >
            {ingredient.actionTag}
          </p>

          {/* One-line benefit (hidden on very small desktop to keep card compact) */}
          <p
            className={`mt-1 line-clamp-2 text-[10.5px] leading-snug text-[#685346] hidden lg:block ${
              isRightAligned ? 'lg:text-right' : ''
            }`}
          >
            {ingredient.benefit}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
