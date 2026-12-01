'use client';

import * as React from 'react';

export interface RotatingSealProps {
  className?: string;
}

/**
 * Editorial circular seal with continuously rotating typography around a stationary leaf mark.
 * Animation respects `prefers-reduced-motion: reduce` via globals.css.
 */
export function RotatingSeal({ className = '' }: RotatingSealProps) {
  const pathId = React.useId();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none text-[#3D271D]/80 ${className}`}
    >
      <div className="relative flex h-full w-full items-center justify-center">
        {/* Continuously Rotating Text Ring */}
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full animate-slow-spin"
        >
          <defs>
            <path
              id={pathId}
              d="M 60,16 A 44,44 0 1,1 60,104 A 44,44 0 1,1 60,16"
              fill="none"
            />
          </defs>

          <text
            fill="currentColor"
            fontSize="8"
            fontWeight="500"
            letterSpacing="1.65"
            dominantBaseline="central"
            className="font-sans uppercase"
          >
            <textPath
              href={`#${pathId}`}
              startOffset="27.8%"
              textAnchor="middle"
            >
              REAL INGREDIENTS
            </textPath>
          </text>

          <text
            fill="currentColor"
            fontSize="8"
            fontWeight="500"
            letterSpacing="1.65"
            dominantBaseline="central"
            className="font-sans uppercase"
          >
            <textPath
              href={`#${pathId}`}
              startOffset="77.8%"
              textAnchor="middle"
            >
              REAL RESULTS
            </textPath>
          </text>

          {/* Symmetric separator dots at 0° and 200° */}
          <circle cx="60" cy="16" r="1.6" fill="currentColor" />
          <circle cx="44.95" cy="101.35" r="1.6" fill="currentColor" />
        </svg>

        {/* Stationary Center Botanical Leaf */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute h-[22%] w-[22%]"
        >
          <path d="M18 5C11.5 5 6 9.8 6 15.5C6 17 7 18 8.5 18C14.2 18 19 12.5 19 6C19 5.4 18.6 5 18 5Z" />
          <path d="M5.5 18.5C8.5 15.5 11.5 12.5 14.5 9.5" />
        </svg>
      </div>
    </div>
  );
}
