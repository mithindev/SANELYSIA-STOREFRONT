'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { LUXURY_EASE } from '@/components/motion';
import type { HeroBottleSpec } from '../../data/hero-stage-data';

interface IngredientThemeBackdropProps {
  spec: HeroBottleSpec;
  reducedMotion: boolean;
}

/**
 * Editorial atmospheric storytelling motifs surrounding the focused serum bottle
 * without obstructing its authentic packaging label. Uses GPU-friendly opacity &
 * transform transitions aligned with the selected formula's botanical identity.
 */
export function IngredientThemeBackdrop({
  spec,
  reducedMotion,
}: IngredientThemeBackdropProps) {
  const { storyTheme } = spec;
  const uid = React.useId().replace(/:/g, '');

  const floatAnimate = reducedMotion
    ? { opacity: 1 }
    : {
        opacity: 1,
        y: [0, -6, 0],
      };

  const floatTransition = reducedMotion
    ? { duration: 0.25 }
    : {
        opacity: { duration: 0.45, ease: LUXURY_EASE },
        y: { duration: 6.5, repeat: Infinity, ease: 'easeInOut' as const },
      };

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.98 }}
      transition={{ duration: reducedMotion ? 0.16 : 0.48, ease: LUXURY_EASE }}
      className="pointer-events-none absolute inset-0 z-[24] overflow-visible select-none"
    >
      {/* Ambient theme luminescence anchored safely behind centered bottle silhouette */}
      <div
        className="absolute inset-0"
        style={{ background: storyTheme.radialGlowCss }}
      />

      <motion.svg
        viewBox="0 0 1024 682"
        className="h-full w-full overflow-visible"
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={floatAnimate}
        transition={floatTransition}
      >
        <defs>
          <radialGradient id={`dew-${uid}`} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="38%" stopColor={storyTheme.secondaryHex} stopOpacity="0.7" />
            <stop offset="82%" stopColor={storyTheme.primaryHex} stopOpacity="0.28" />
            <stop offset="100%" stopColor={storyTheme.deepHex} stopOpacity="0.1" />
          </radialGradient>
          <linearGradient id={`botanical-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={storyTheme.secondaryHex} stopOpacity="0.9" />
            <stop offset="55%" stopColor={storyTheme.primaryHex} stopOpacity="0.58" />
            <stop offset="100%" stopColor={storyTheme.deepHex} stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {storyTheme.themeKind === 'sage-botanical' && (
          <g>
            {/* Left botanical sage sprig curving gently around outer negative space */}
            <path
              d="M274 470 C248 398, 250 318, 304 260 C316 328, 308 408, 274 470 Z"
              fill={`url(#botanical-${uid})`}
              opacity="0.72"
            />
            <path
              d="M276 468 C264 388, 282 316, 303 262"
              stroke="#FAF7F2"
              strokeWidth="1.5"
              strokeOpacity="0.55"
              fill="none"
            />
            <path
              d="M744 452 C776 382, 774 302, 722 246 C708 312, 714 390, 744 452 Z"
              fill={`url(#botanical-${uid})`}
              opacity="0.65"
            />
            {/* Translucent dew droplets & delicate molecular orbit curves */}
            <circle cx="344" cy="212" r="17" fill={`url(#dew-${uid})`} />
            <ellipse cx="339" cy="206" rx="5.5" ry="2.8" transform="rotate(-24 339 206)" fill="#FFFFFF" fillOpacity="0.86" />
            <circle cx="690" cy="222" r="22" fill={`url(#dew-${uid})`} />
            <ellipse cx="683" cy="214" rx="7" ry="3.5" transform="rotate(-24 683 214)" fill="#FFFFFF" fillOpacity="0.88" />
            <circle cx="322" cy="402" r="11" fill={`url(#dew-${uid})`} />
            <circle cx="712" cy="396" r="14" fill={`url(#dew-${uid})`} />
            {/* Subtle molecular hexagon geometry */}
            <g stroke={storyTheme.primaryHex} strokeOpacity="0.28" strokeWidth="1.2" fill="none">
              <polygon points="318,308 336,298 354,308 354,328 336,338 318,328" />
              <line x1="354" y1="308" x2="378" y2="294" strokeDasharray="3 3" />
              <circle cx="381" cy="292" r="3" fill={storyTheme.primaryHex} fillOpacity="0.4" />
              <polygon points="676,326 694,316 712,326 712,346 694,356 676,346" />
              <circle cx="676" cy="326" r="2.8" fill={storyTheme.primaryHex} fillOpacity="0.45" />
            </g>
          </g>
        )}

        {storyTheme.themeKind === 'citrus-amber' && (
          <g>
            {/* Delicate citrus-arc botanical geometry in champagne-orange flanking negative space */}
            <g transform="translate(310 356) rotate(-18)" opacity="0.58">
              <path
                d="M-64,0 A64,64 0 0,1 64,0 Z"
                fill="none"
                stroke="#D97228"
                strokeWidth="2.2"
                strokeOpacity="0.48"
              />
              <path
                d="M-50,-4 A50,50 0 0,1 50,-4 Z"
                fill="#F9D59E"
                fillOpacity="0.34"
              />
              <line x1="0" y1="-2" x2="-34" y2="-34" stroke="#FAF7F2" strokeWidth="1.4" strokeOpacity="0.65" />
              <line x1="0" y1="-2" x2="0" y2="-48" stroke="#FAF7F2" strokeWidth="1.4" strokeOpacity="0.65" />
              <line x1="0" y1="-2" x2="34" y2="-34" stroke="#FAF7F2" strokeWidth="1.4" strokeOpacity="0.65" />
            </g>
            <g transform="translate(714 294) rotate(22)" opacity="0.52">
              <path
                d="M-52,0 A52,52 0 0,1 52,0 Z"
                fill="#F7C983"
                fillOpacity="0.28"
                stroke="#D97228"
                strokeWidth="1.8"
                strokeOpacity="0.42"
              />
            </g>
            {/* Radiant golden serum droplets & luminous champagne bokeh motes */}
            <circle cx="678" cy="216" r="24" fill={`url(#dew-${uid})`} />
            <ellipse cx="670" cy="208" rx="8" ry="4" transform="rotate(-24 670 208)" fill="#FFFFFF" fillOpacity="0.88" />
            <circle cx="348" cy="218" r="16" fill={`url(#dew-${uid})`} />
            <circle cx="696" cy="404" r="19" fill={`url(#dew-${uid})`} />
            <ellipse cx="690" cy="398" rx="6" ry="3" transform="rotate(-24 690 398)" fill="#FFFFFF" fillOpacity="0.85" />
            <circle cx="352" cy="414" r="12" fill={`url(#dew-${uid})`} />
            <circle cx="640" cy="176" r="4.5" fill="#D97228" fillOpacity="0.4" />
            <circle cx="384" cy="172" r="3.5" fill="#E8A44B" fillOpacity="0.48" />
          </g>
        )}

        {storyTheme.themeKind === 'lavender-pearl' && (
          <g>
            {/* French lavender stems framing lower-left & upper-right */}
            <g opacity="0.72">
              <path d="M276 462 C294 402, 314 342, 336 276" stroke="#6E5289" strokeWidth="2.2" fill="none" />
              {[0, 1, 2, 3, 4].map((idx) => {
                const bx = 304 + idx * 7.5;
                const by = 374 - idx * 23;
                return (
                  <g key={`lav-l-${idx}`}>
                    <ellipse cx={bx - 8} cy={by - 3} rx="6.5" ry="4" transform={`rotate(-32 ${bx - 8} ${by - 3})`} fill="#9F7FC0" fillOpacity="0.72" />
                    <ellipse cx={bx + 7} cy={by + 2} rx="6.5" ry="4" transform={`rotate(26 ${bx + 7} ${by + 2})`} fill="#B79BD4" fillOpacity="0.68" />
                  </g>
                );
              })}
              <path d="M736 446 C714 388, 694 334, 676 266" stroke="#6E5289" strokeWidth="2" fill="none" />
              {[0, 1, 2, 3].map((idx) => {
                const bx = 706 - idx * 7.5;
                const by = 368 - idx * 24;
                return (
                  <g key={`lav-r-${idx}`}>
                    <ellipse cx={bx - 7} cy={by + 2} rx="6" ry="3.8" transform={`rotate(-26 ${bx - 7} ${by + 2})`} fill="#9F7FC0" fillOpacity="0.68" />
                    <ellipse cx={bx + 8} cy={by - 3} rx="6" ry="3.8" transform={`rotate(30 ${bx + 8} ${by - 3})`} fill="#C5AEDF" fillOpacity="0.7" />
                  </g>
                );
              })}
            </g>
            {/* Pearlescent spheres & silky fluid arc */}
            <path
              d="M312 426 Q512 468 712 414"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeOpacity="0.62"
              fill="none"
            />
            <circle cx="352" cy="210" r="20" fill={`url(#dew-${uid})`} />
            <ellipse cx="345" cy="203" rx="6.5" ry="3.4" transform="rotate(-24 345 203)" fill="#FFFFFF" fillOpacity="0.92" />
            <circle cx="678" cy="212" r="16" fill={`url(#dew-${uid})`} />
            <circle cx="696" cy="402" r="22" fill={`url(#dew-${uid})`} />
            <ellipse cx="688" cy="394" rx="7" ry="3.6" transform="rotate(-24 688 394)" fill="#FFFFFF" fillOpacity="0.9" />
            <circle cx="330" cy="406" r="12" fill={`url(#dew-${uid})`} />
          </g>
        )}

        {storyTheme.themeKind === 'cream-mineral' && (
          <g>
            {/* Warm cream silk waves & refined mineral champagne details */}
            <path
              d="M276 382 Q334 328 380 356"
              stroke="#C29F6D"
              strokeWidth="1.8"
              strokeOpacity="0.45"
              fill="none"
            />
            <path
              d="M648 352 Q704 316 748 378"
              stroke="#C29F6D"
              strokeWidth="1.8"
              strokeOpacity="0.45"
              fill="none"
            />
            {/* Chamfered champagne-mineral facets */}
            <polygon
              points="318,290 344,274 358,302 332,318"
              fill="#F8F0E2"
              fillOpacity="0.62"
              stroke="#C29F6D"
              strokeWidth="1.1"
              strokeOpacity="0.4"
            />
            <polygon
              points="674,296 700,280 714,308 688,324"
              fill="#F8F0E2"
              fillOpacity="0.62"
              stroke="#C29F6D"
              strokeWidth="1.1"
              strokeOpacity="0.4"
            />
            {/* Warm champagne serum droplets */}
            <circle cx="346" cy="214" r="18" fill={`url(#dew-${uid})`} />
            <ellipse cx="340" cy="207" rx="5.8" ry="3" transform="rotate(-24 340 207)" fill="#FFFFFF" fillOpacity="0.9" />
            <circle cx="678" cy="206" r="23" fill={`url(#dew-${uid})`} />
            <ellipse cx="671" cy="198" rx="7.2" ry="3.6" transform="rotate(-24 671 198)" fill="#FFFFFF" fillOpacity="0.92" />
            <circle cx="702" cy="406" r="16" fill={`url(#dew-${uid})`} />
            <circle cx="326" cy="410" r="13" fill={`url(#dew-${uid})`} />
          </g>
        )}
      </motion.svg>
    </motion.div>
  );
}
