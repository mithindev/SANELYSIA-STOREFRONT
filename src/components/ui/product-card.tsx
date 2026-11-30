'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, ArrowUpRight, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ProductPresentationModel } from '@/lib/backend/mappers/product';
import { useCart } from '@/components/cart/cart-context';

export interface ProductCardProps {
  product: ProductPresentationModel;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = React.useState(false);
  const [adding, setAdding] = React.useState(false);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (adding || !product.inStock) return;
    setAdding(true);
    const ok = await addItem(product, product.variants[0]?.id || product.variants[0]?.title, 1);
    setAdding(false);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1600);
    }
  };

  const badgeText = product.badge || (index === 0 ? 'SIGNATURE RITUAL' : `0${index + 1} — DAILY CARE`);
  const secondaryImage = product.gallery.find((img) => img.url && img.url !== product.image);

  return (
    <article className="product-card group flex flex-col justify-between">
      {/* Visual Frame */}
      <div className="relative overflow-hidden rounded-sm bg-[#F3ECE2] border border-[#E7DDD2] aspect-[4/5] w-full">
        <Link
          href={`/product/${product.slug}`}
          className="block w-full h-full relative"
          aria-label={`View ${product.title}`}
        >
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover object-center transition-all duration-500 ease-out group-hover:scale-[1.035] ${
              secondaryImage ? 'group-hover:opacity-0' : ''
            }`}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage.url}
              alt={`${product.title} — collection texture`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-center opacity-0 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.035]"
            />
          )}
        </Link>

        {/* Top-Left Editorial Badge */}
        <span className="absolute left-3 top-3 border border-[#3D271D]/15 bg-[#FAF7F2]/90 backdrop-blur-xs px-2 py-1 text-[9px] font-sans font-medium uppercase tracking-[0.12em] text-[#3D271D] select-none">
          {badgeText}
        </span>

        {/* Top-Right Packaging Color Theme Swatch */}
        <span
          className="absolute right-3 top-3 hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[8px] font-sans font-semibold uppercase tracking-[0.12em] backdrop-blur-xs select-none"
          style={{
            backgroundColor: `${product.colorTheme.surfaceHex}E6`,
            borderColor: product.colorTheme.borderHex,
            color: product.colorTheme.textHex,
          }}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full shrink-0"
            style={{ backgroundColor: product.colorTheme.primaryHex }}
          />
          <span>{product.colorTheme.name}</span>
        </span>

        {/* Quick Add Slide-up Action on Hover / Focus */}
        <div className="product-quick absolute inset-x-0 bottom-0 z-10 transition-transform duration-220 ease-out">
          {product.inStock ? (
            <motion.button
              type="button"
              onClick={handleQuickAdd}
              disabled={adding}
              whileTap={{ scale: 0.985 }}
              aria-label={`Quick add ${product.title} to bag`}
              className="flex min-h-11 w-full items-center justify-between bg-[#3D271D] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[#5A3825] cursor-pointer disabled:opacity-75"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={justAdded ? 'added' : adding ? 'adding' : 'add'}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="flex items-center gap-2"
                >
                  {justAdded ? <Check size={14} className="text-[#C3A27B]" /> : <Plus size={14} />}
                  <span>{justAdded ? 'Added to bag' : adding ? 'Adding…' : 'Add to bag'}</span>
                </motion.span>
              </AnimatePresence>
              <span>{product.formattedPrice}</span>
            </motion.button>
          ) : (
            <Link
              href={`/product/${product.slug}`}
              className="flex min-h-11 items-center justify-between bg-[#3D271D] px-4 py-3 text-[10px] uppercase tracking-[0.14em] text-[#FAF7F2]"
            >
              <span>Out of stock</span>
              <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </div>

      {/* Meta info below image */}
      <div className="mt-4 flex items-start justify-between gap-3">
        <Link href={`/product/${product.slug}`} className="flex-1">
          <h3 className="font-serif text-[16px] sm:text-[18px] text-[#3D271D] font-normal leading-snug group-hover:text-[#5A3825] transition-colors">
            {product.title}
          </h3>
          <p className="mt-2 text-[9px] uppercase tracking-[0.13em] text-[#8E7B6F] line-clamp-1">
            {product.subtitle}
          </p>
        </Link>
        <p className="shrink-0 pt-0.5 text-xs font-semibold sm:text-sm text-[#3D271D]">
          {product.formattedPrice}
        </p>
      </div>
    </article>
  );
}
