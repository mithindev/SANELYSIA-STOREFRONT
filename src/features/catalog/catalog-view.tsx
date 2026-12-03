'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ProductPresentationModel } from '@/lib/backend/mappers/product';
import { ProductCard } from '@/components/ui/product-card';
import { Reveal, MarkerHighlight, LUXURY_EASE } from '@/components/motion';

export interface CatalogCategoryTab {
  value: string;
  label: string;
}

const DEFAULT_CATEGORIES: CatalogCategoryTab[] = [
  { value: 'all', label: 'All Products' },
  { value: 'serums', label: 'Targeted Serums' },
  { value: 'night-care', label: 'Night Care' },
  { value: 'bundles', label: 'Value Sets' },
];

const concernFilters = [
  { value: 'all', label: 'All Concerns' },
  { value: 'brightening', label: 'Brightening & Radiance' },
  { value: 'pigmentation', label: 'Dark Spots & Pigmentation' },
  { value: 'oil-control', label: 'Oil & Pore Care' },
  { value: 'hydration', label: 'Hydration & Renewal' },
];

interface CatalogViewProps {
  products: ProductPresentationModel[];
  categories?: CatalogCategoryTab[];
  initialCategory?: string;
  initialConcern?: string;
  initialQuery?: string;
  initialSort?: string;
  totalCount?: number;
}

export function CatalogView({
  products,
  categories = DEFAULT_CATEGORIES,
  initialCategory = 'all',
  initialConcern = 'all',
  initialQuery = '',
  initialSort = 'featured',
  totalCount,
}: CatalogViewProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = React.useState(initialQuery);
  const [isPending, startTransition] = React.useTransition();

  React.useEffect(() => {
    setSearchInput(initialQuery);
  }, [initialQuery]);

  const navigateWithParams = React.useCallback(
    (overrides: {
      category?: string;
      concern?: string;
      query?: string;
      sort?: string;
    }) => {
      const nextCategory = overrides.category ?? initialCategory;
      const nextConcern = overrides.concern ?? initialConcern;
      const nextQuery = overrides.query ?? searchInput;
      const nextSort = overrides.sort ?? initialSort;

      const sp = new URLSearchParams();
      if (nextCategory && nextCategory !== 'all') sp.set('category', nextCategory);
      if (nextConcern && nextConcern !== 'all') sp.set('concern', nextConcern);
      if (nextQuery.trim()) sp.set('query', nextQuery.trim());
      if (nextSort && nextSort !== 'featured') sp.set('sort', nextSort);

      const qs = sp.toString();
      startTransition(() => {
        router.push(`/shop${qs ? `?${qs}` : ''}`, { scroll: false });
      });
    },
    [initialCategory, initialConcern, initialSort, router, searchInput]
  );

  // Debounce server-side catalog search query
  React.useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === initialQuery.trim()) return;
    const timer = setTimeout(() => {
      navigateWithParams({ query: trimmed });
    }, 320);
    return () => clearTimeout(timer);
  }, [searchInput, initialQuery, navigateWithParams]);

  const activeCategory = categories.some((c) => c.value === initialCategory)
    ? initialCategory
    : 'all';
  const count = totalCount ?? products.length;

  return (
    <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 py-14 lg:py-20">
      {/* Header */}
      <Reveal immediate>
        <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
          THE SAN ELYSIA COLLECTION
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.045em] leading-[1.1] text-[#3D271D]">
            Targeted actives,
            <br />
            <MarkerHighlight immediate delay={0.28} className="italic font-normal text-[#3D271D]">
              for everyday clarity.
            </MarkerHighlight>
          </h1>
          <p className="max-w-[380px] text-sm leading-relaxed text-[#685346]">
            Four targeted brightening and oil-balancing serums paired with an overnight night cream —
            made to fade dark spots, balance oil, and keep your skin comfortable.
          </p>
        </div>
      </Reveal>

      {/* Category Tabs */}
      <nav
        aria-label="Product categories"
        className="mt-10 flex flex-wrap gap-x-7 gap-y-2 border-b border-[#3D271D]/20"
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => navigateWithParams({ category: cat.value })}
              className={`relative min-h-12 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                isActive ? 'text-[#3D271D]' : 'text-[#8E7B6F] hover:text-[#3D271D]'
              }`}
            >
              {cat.label}
              {isActive && (
                <motion.span
                  layoutId="catalog-active-tab"
                  transition={{ duration: 0.3, ease: LUXURY_EASE }}
                  className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#3D271D]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Skin Concern Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E7B6F] mr-2">
          By Concern:
        </span>
        {concernFilters.map((concern) => (
          <button
            key={concern.value}
            type="button"
            onClick={() => navigateWithParams({ concern: concern.value })}
            className={`px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] rounded-full border transition-colors cursor-pointer ${
              initialConcern === concern.value
                ? 'border-[#3D271D] bg-[#3D271D] text-[#FAF7F2]'
                : 'border-[#E7DDD2] bg-[#FFFDF9] text-[#685346] hover:border-[#3D271D]/50'
            }`}
          >
            {concern.label}
          </button>
        ))}
      </div>

      {/* Search & Sort Toolbar */}
      <div className="my-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center border border-[#3D271D]/20 bg-[#FFFDF9] px-3.5 rounded-xs w-full sm:w-auto">
          <Search size={16} strokeWidth={1.5} className="text-[#8E7B6F]" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search serum, active or concern…"
            aria-label="Search products"
            className="min-w-0 bg-transparent p-3 text-xs text-[#3D271D] placeholder:text-[#8E7B6F] outline-none w-64"
          />
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[11px] text-[#8E7B6F] font-sans">
            {isPending ? 'Updating…' : `${count} ${count === 1 ? 'product' : 'products'}`}
          </span>
          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={initialSort}
              onChange={(e) => navigateWithParams({ sort: e.target.value })}
              className="h-11 border border-[#3D271D]/20 bg-[#FFFDF9] px-3 text-xs text-[#3D271D] rounded-xs outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid or Empty */}
      {products.length > 0 ? (
        <motion.div
          layout
          className={`grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 lg:gap-x-8 transition-opacity ${
            isPending ? 'opacity-65' : 'opacity-100'
          }`}
        >
          <AnimatePresence mode="popLayout">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.32, ease: LUXURY_EASE }}
              >
                <ProductCard product={product} index={index} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="py-20 text-center">
          <h2 className="font-serif text-3xl text-[#3D271D]">No products match that filter.</h2>
          <p className="mt-3 text-sm text-[#685346]">
            Try clearing your search or concern filters to browse the full SAN ELYSIA collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              navigateWithParams({ category: 'all', concern: 'all', query: '', sort: 'featured' });
            }}
            className="mt-6 inline-flex min-h-12 items-center gap-2 bg-[#5A3825] px-6 py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-[#FAF7F2] rounded-sm hover:bg-[#3D271D] cursor-pointer"
          >
            <span>Explore everything</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Ritual Bundles Banner Footer */}
      <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-y border-[#3D271D]/20 bg-[#F3ECE2]/60 p-7 sm:p-9 rounded-xs">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#3D271D]">
            Pair your morning glow with overnight renewal.
          </h2>
          <p className="mt-2 text-xs text-[#685346]">
            Save up to 12% and get free shipping across India on our AM/PM sets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateWithParams({ category: 'bundles', concern: 'all' })}
          className="inline-flex min-h-12 items-center gap-2 border border-[#3D271D]/25 bg-transparent px-6 py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-[#3D271D] rounded-sm hover:border-[#3D271D] hover:bg-[#FAF7F2] cursor-pointer"
        >
          <span>View sets</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
