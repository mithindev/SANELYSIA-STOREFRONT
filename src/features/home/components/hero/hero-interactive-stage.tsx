'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Plus, X } from 'lucide-react';
import { catalogProducts } from '@/data/catalog';
import { ProductPresentationModel } from '@/lib/backend/mappers/product';
import { useCart } from '@/components/cart/cart-context';
import { LUXURY_EASE } from '@/components/motion';
import {
  HERO_BOTTLE_SPECS,
  HERO_ENVIRONMENT_BG_SRC,
  HERO_ENVIRONMENT_FG_SRC,
  HERO_MASTER_FALLBACK_SRC,
  type HeroBottleSpec,
} from '../../data/hero-stage-data';
import { IngredientSplashCard } from './ingredient-splash-card';
import { IngredientThemeBackdrop } from './ingredient-theme-backdrop';
import { SkinConcernStrip } from './skin-concern-strip';

export function HeroInteractiveStage() {
  const [activeSlug, setActiveSlug] = React.useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = React.useState<string | null>(null);
  const [justAddedSlug, setJustAddedSlug] = React.useState<string | null>(null);
  const [layerAssetFailed, setLayerAssetFailed] = React.useState(false);
  const [isDesktop, setIsDesktop] = React.useState(true);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { addItem } = useCart();

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const activeSpec: HeroBottleSpec | null = React.useMemo(
    () => HERO_BOTTLE_SPECS.find((b) => b.slug === activeSlug) ?? null,
    [activeSlug]
  );

  const activeCatalogProduct = React.useMemo(
    () => catalogProducts.find((p) => p.slug === activeSlug) ?? null,
    [activeSlug]
  );

  React.useEffect(() => {
    if (!activeSlug) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSlug(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSlug]);

  const handleBottleClick = (slug: string) => {
    setActiveSlug((current) => (current === slug ? null : slug));
  };

  const handleConcernSelect = (targetSlug: string) => {
    setActiveSlug((current) => (current === targetSlug ? null : targetSlug));
  };

  const handleQuickAdd = async () => {
    if (!activeCatalogProduct) return;
    const presentationProduct: ProductPresentationModel = {
      id: activeCatalogProduct.id,
      productId: activeCatalogProduct.id,
      slug: activeCatalogProduct.slug,
      title: activeCatalogProduct.title,
      brand: activeCatalogProduct.brand,
      category: activeCatalogProduct.category,
      productType: 'SIMPLE',
      isParent: false,
      formattedPrice: activeCatalogProduct.formattedPrice,
      rawPricePaise: activeCatalogProduct.pricePaise,
      pricePaise: activeCatalogProduct.pricePaise,
      formattedCompareAtPrice: activeCatalogProduct.formattedCompareAtPrice,
      compareAtPricePaise: activeCatalogProduct.compareAtPricePaise,
      badge: activeCatalogProduct.badge,
      inStock: activeCatalogProduct.inStock,
      availableStock: activeCatalogProduct.availableQuantity,
      availableQuantity: activeCatalogProduct.availableQuantity,
      image: activeCatalogProduct.image,
      heroImage: { url: activeCatalogProduct.image, alt: activeCatalogProduct.title },
      gallery: activeCatalogProduct.gallery.map((url, idx) => ({
        id: `${activeCatalogProduct.id}-${idx}`,
        url,
        alt: activeCatalogProduct.title,
      })),
      frontLabel: activeCatalogProduct.frontLabel,
      subtitle: activeCatalogProduct.subtitle,
      shortDescription: activeCatalogProduct.shortDescription,
      descriptionHtml: activeCatalogProduct.descriptionHtml,
      concerns: activeCatalogProduct.concerns,
      benefits: activeCatalogProduct.benefits,
      keyActives: activeCatalogProduct.keyActives,
      ingredients: activeCatalogProduct.ingredients,
      inci: activeCatalogProduct.inci,
      howToUse: activeCatalogProduct.howToUse,
      suitableFor: activeCatalogProduct.suitableFor,
      caution: activeCatalogProduct.caution,
      storage: activeCatalogProduct.storage,
      colorTheme: activeCatalogProduct.colorTheme,
      branchAvailability: [],
      variants: activeCatalogProduct.variants.map((v) => ({
        id: v.id,
        title: v.title,
        sku: activeCatalogProduct.slug.toUpperCase(),
        pricePaise: v.pricePaise,
        formattedPrice: v.formattedPrice,
        inStock: activeCatalogProduct.inStock,
        availableQuantity: activeCatalogProduct.availableQuantity,
        attributes: {},
      })),
    };
    await addItem(
      presentationProduct,
      activeCatalogProduct.variants[0]?.title || 'Default',
      1
    );
    setJustAddedSlug(activeCatalogProduct.slug);
    setTimeout(() => setJustAddedSlug(null), 1600);
  };

  const isInspecting = activeSpec !== null;

  // Camera push-in vector: pans the environment subtly away from the selected bottle
  // so it reads as moving closer within the same physical limestone composition.
  const cameraPanXPercent = activeSpec
    ? (50 - activeSpec.restLayout.leftPercent) * 0.24
    : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* ================================================================= */}
      {/* UNBOXED ORGANIC COMPOSITION ON #FAF7F2 CANVAS (1024x682 / 3:2)    */}
      {/* ================================================================= */}
      <div className="relative w-full overflow-visible">
        {/* Soft warm studio luminescence behind resting or focused collection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: activeSpec
              ? activeSpec.storyTheme.radialGlowCss
              : 'radial-gradient(ellipse 76% 44% at 50% 82%, rgba(229, 215, 198, 0.35) 0%, rgba(250, 247, 242, 0) 72%)',
          }}
        />

        {/* Click-away backdrop reset when inspecting */}
        {isInspecting && (
          <button
            type="button"
            aria-label="Reset formula spotlight view"
            onClick={() => setActiveSlug(null)}
            className="absolute inset-0 z-10 cursor-default bg-transparent"
          />
        )}

        {/* =============================================================== */}
        {/* MASTER 3:2 ENVIRONMENT PLATE + 4 SINGLE-DOM SERUM BOTTLES       */}
        {/* =============================================================== */}
        <div className="relative mx-auto aspect-[1024/682] w-full max-w-[720px]">
          {layerAssetFailed ? (
            /* Graceful Fallback: Approved Master Reference Composition */
            <div className="relative h-full w-full select-none">
              <Image
                src={HERO_MASTER_FALLBACK_SRC}
                alt="SAN ELYSIA four-serum collection arranged on natural limestone plinths with botanical accents"
                fill
                priority
                sizes="(max-width: 768px) 96vw, 680px"
                className="object-contain"
              />
            </div>
          ) : (
            <>
              {/* Background Limestone & Botanical Plate (Continuous camera push-in) */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? { opacity: isInspecting ? 0.38 : 1 }
                    : {
                        opacity: isInspecting ? 0.42 : 1,
                        scale: isInspecting ? 1.09 : 1,
                        x: isInspecting ? `${cameraPanXPercent}%` : '0%',
                        y: isInspecting ? '2.2%' : '0%',
                      }
                }
                transition={{ duration: prefersReducedMotion ? 0.16 : 0.55, ease: LUXURY_EASE }}
                style={{
                  filter: isInspecting ? 'blur(2.5px)' : 'blur(0px)',
                  transition: 'filter 480ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute inset-0 z-[5] select-none will-change-transform"
              >
                <Image
                  src={HERO_ENVIRONMENT_BG_SRC}
                  alt="Natural travertine limestone formations with tea leaves, citrus slice, lavender, jasmine, and golden serum spheres"
                  fill
                  priority
                  onError={() => setLayerAssetFailed(true)}
                  sizes="(max-width: 768px) 96vw, 680px"
                  className="object-contain"
                />
              </motion.div>

              {/* Product-Specific Ingredient Storytelling Layer (Behind focused bottle only) */}
              <AnimatePresence mode="wait">
                {activeSpec && (
                  <IngredientThemeBackdrop
                    key={`theme-${activeSpec.slug}`}
                    spec={activeSpec}
                    reducedMotion={prefersReducedMotion}
                  />
                )}
              </AnimatePresence>

              {/* 4 Authentic Single-DOM Serum Bottles (FLIP / shared-layout motion inside one scene) */}
              {HERO_BOTTLE_SPECS.map((bottle) => {
                const isActive = activeSlug === bottle.slug;
                const isSubordinate = isInspecting && !isActive;
                const isHovered = hoveredSlug === bottle.slug;
                const aspectRatio = `${bottle.cutoutWidth} / ${bottle.cutoutHeight}`;
                const subLeft =
                  bottle.restLayout.leftPercent + cameraPanXPercent * 0.48;

                return (
                  <motion.button
                    key={bottle.slug}
                    type="button"
                    onClick={() => handleBottleClick(bottle.slug)}
                    onMouseEnter={() => setHoveredSlug(bottle.slug)}
                    onMouseLeave={() =>
                      setHoveredSlug((cur) => (cur === bottle.slug ? null : cur))
                    }
                    aria-pressed={isActive}
                    aria-label={`Inspect ingredients for ${bottle.title} (${bottle.packagingLabel})`}
                    initial={false}
                    animate={
                      isActive
                        ? {
                            left: '50%',
                            bottom: isDesktop ? '25%' : '8%',
                            height: isDesktop ? '63%' : '82%',
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            zIndex: 35,
                          }
                        : isSubordinate
                          ? {
                              left: `${subLeft}%`,
                              bottom: `${bottle.restLayout.bottomPercent}%`,
                              height: `${bottle.restLayout.heightPercent}%`,
                              opacity: 0.24,
                              scale: 0.94,
                              y: 4,
                              zIndex: 12,
                            }
                          : {
                              left: `${bottle.restLayout.leftPercent}%`,
                              bottom: `${bottle.restLayout.bottomPercent}%`,
                              height: `${bottle.restLayout.heightPercent}%`,
                              opacity: hoveredSlug && !isHovered ? 0.92 : 1,
                              scale: 1,
                              y: isHovered && !prefersReducedMotion ? -8 : 0,
                              zIndex: isHovered ? 32 : bottle.restLayout.zIndex,
                            }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.18 }
                        : {
                            type: 'spring',
                            stiffness: 260,
                            damping: 26,
                            mass: 0.88,
                          }
                    }
                    style={{
                      position: 'absolute',
                      aspectRatio,
                      transformOrigin: 'bottom center',
                      x: '-50%',
                      filter: isSubordinate ? 'blur(1.6px)' : 'blur(0px)',
                      transition: 'filter 380ms ease-out',
                    }}
                    className="group cursor-pointer rounded-xl will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A3825] focus-visible:ring-offset-4"
                  >
                    {/* Whisper-soft editorial title on hover when in collection view */}
                    {!isInspecting && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap font-serif text-[14px] italic text-[#3D271D] transition-all duration-200 ${
                          isHovered
                            ? 'translate-y-0 opacity-100'
                            : 'translate-y-1 opacity-0'
                        }`}
                      >
                        {bottle.title}
                      </span>
                    )}

                    <Image
                      src={bottle.cutoutSrc}
                      alt={`${bottle.title} — ${bottle.packagingLabel}`}
                      fill
                      priority
                      sizes="(max-width: 768px) 105px, 165px"
                      className={`object-contain transition-all duration-300 ${
                        isActive
                          ? 'drop-shadow-[0_18px_28px_rgba(42,24,15,0.34)]'
                          : 'drop-shadow-[0_10px_14px_rgba(42,24,15,0.24)]'
                      }`}
                    />

                    {/* Grounded realistic stone contact shadow */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -bottom-1 left-1/2 h-[6%] w-[108%] -translate-x-1/2 rounded-full blur-[3px] transition-all duration-300 ${
                        isActive
                          ? 'opacity-85 scale-x-105'
                          : isHovered
                            ? 'opacity-45 scale-x-90'
                            : 'opacity-80 scale-x-100'
                      }`}
                      style={{
                        background:
                          'radial-gradient(ellipse at center, rgba(42,24,15,0.48) 0%, rgba(42,24,15,0.14) 55%, transparent 78%)',
                      }}
                    />
                  </motion.button>
                );
              })}

              {/* Foreground Botanical Overlap Plate (White blossoms, orange slice tip, lavender, golden spheres) */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? { opacity: isInspecting ? 0.1 : 1 }
                    : {
                        opacity: isInspecting ? 0.14 : hoveredSlug ? 0.52 : 1,
                        scale: isInspecting ? 1.12 : 1,
                        x: isInspecting ? `${cameraPanXPercent * 1.15}%` : '0%',
                        y: isInspecting ? '3%' : '0%',
                      }
                }
                transition={{ duration: prefersReducedMotion ? 0.16 : 0.48, ease: LUXURY_EASE }}
                style={{
                  filter: isInspecting ? 'blur(2.5px)' : 'blur(0px)',
                  transition: 'filter 420ms ease-out',
                }}
                className="pointer-events-none absolute inset-0 z-[28] select-none will-change-transform"
              >
                <Image
                  src={HERO_ENVIRONMENT_FG_SRC}
                  alt=""
                  fill
                  onError={() => setLayerAssetFailed(true)}
                  sizes="(max-width: 768px) 96vw, 680px"
                  className="object-contain"
                />
              </motion.div>
            </>
          )}
        </div>

        {/* =============================================================== */}
        {/* PRODUCT PURCHASING INFO & FORMULA CONTROLS                      */}
        {/* Desktop: Integrated along lower spotlight canvas                */}
        {/* Mobile: Flows cleanly ABOVE ingredients below the focused bottle*/}
        {/* =============================================================== */}
        <AnimatePresence>
          {activeSpec && (
            <motion.div
              key={`caption-${activeSpec.slug}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: LUXURY_EASE }}
              className="relative z-40 mt-4 flex flex-col items-center text-center lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0"
            >
              <span aria-hidden="true" className="mb-2 h-px w-10 bg-[#3D271D]/20" />
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8E7B6F]">
                {activeSpec.volumeLabel} · {activeSpec.packagingLabel}
              </p>
              <div className="mt-0.5 flex flex-wrap items-baseline justify-center gap-x-2.5">
                <span className="font-serif text-xl font-medium text-[#3D271D]">
                  {activeSpec.title}
                </span>
                <span className="text-xs font-semibold text-[#5A3825]">
                  {activeSpec.formattedPrice}
                </span>
              </div>
              <p className="mt-1 max-w-[430px] text-[11px] leading-snug text-[#685346]">
                {activeSpec.formulaSummary}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-4 text-[10px] font-semibold uppercase tracking-[0.15em]">
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="inline-flex min-h-8 items-center gap-1.5 border-b border-[#3D271D]/45 pb-0.5 text-[#3D271D] transition-colors hover:border-[#3D271D] hover:text-[#5A3825] cursor-pointer"
                >
                  {justAddedSlug === activeSpec.slug ? (
                    <>
                      <Check className="h-3 w-3 text-[#5A3825]" />
                      <span>Added to bag</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3" />
                      <span>Add to bag</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/product/${activeSpec.slug}`}
                  className="inline-flex min-h-8 items-center gap-1 border-b border-transparent pb-0.5 text-[#685346] transition-colors hover:border-[#3D271D]/30 hover:text-[#3D271D]"
                >
                  <span>Explore formula</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>

                <button
                  type="button"
                  onClick={() => setActiveSlug(null)}
                  aria-label="Close ingredient view"
                  className="inline-flex min-h-8 items-center gap-1 pb-0.5 text-[#8E7B6F] transition-colors hover:text-[#3D271D] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  <span>Return to collection</span>
                </button>
              </div>

              {/* Subtle direct formula switcher across all 4 serums */}
              <div
                role="tablist"
                aria-label="Switch active serum formula"
                className="mt-2.5 flex flex-wrap items-center justify-center gap-3 text-[9px] uppercase tracking-[0.16em]"
              >
                {HERO_BOTTLE_SPECS.map((item) => {
                  const selected = item.slug === activeSpec.slug;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveSlug(item.slug)}
                      className={`pb-0.5 transition-colors cursor-pointer ${
                        selected
                          ? 'border-b border-[#5A3825] font-semibold text-[#3D271D]'
                          : 'text-[#8E7B6F] hover:text-[#3D271D]'
                      }`}
                    >
                      {item.title}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* =============================================================== */}
        {/* ACTIVE INGREDIENT CALLOUTS (SINGLE DOM PER ACTIVE SERUM)        */}
        {/* Desktop: Perimeter negative-space slots with hairline leaders   */}
        {/* Mobile: Clean structured non-overlapping grid below caption     */}
        {/* =============================================================== */}
        <AnimatePresence>
          {activeSpec && (
            <motion.div
              key={`callouts-${activeSpec.slug}`}
              initial={false}
              className="relative z-30 mt-5 grid grid-cols-1 gap-3 border-t border-[#3D271D]/10 pt-4 sm:grid-cols-2 lg:pointer-events-none lg:absolute lg:inset-0 lg:mt-0 lg:block lg:border-t-0 lg:pt-0"
            >
              {activeSpec.splashIngredients.map((ing, index) => (
                <IngredientSplashCard
                  key={ing.id}
                  ingredient={ing}
                  index={index}
                  reducedMotion={prefersReducedMotion}
                  isDesktop={isDesktop}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ================================================================= */}
      {/* QUIET EDITORIAL BOTTOM SHELF (CONCERN MACROS + RITUAL LINK)      */}
      {/* ================================================================= */}
      <div className="grid gap-5 border-t border-[#3D271D]/12 pt-5 sm:grid-cols-[1.55fr_1fr] sm:items-center">
        <SkinConcernStrip
          activeProductSlug={activeSlug}
          onSelectConcern={handleConcernSelect}
        />

        <Link
          href="#ritual"
          className="group flex flex-col justify-center sm:border-l sm:border-[#3D271D]/12 sm:pl-5 transition-colors"
        >
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8E7B6F]">
            01 — THE EVERYDAY RITUAL
          </p>
          <p className="mt-1.5 flex items-center justify-between gap-2 font-serif text-[19px] leading-snug text-[#3D271D] group-hover:text-[#5A3825]">
            <span>Four precision formulas.</span>
            <ArrowRight
              size={16}
              strokeWidth={1.5}
              className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
            />
          </p>
        </Link>
      </div>
    </div>
  );
}
