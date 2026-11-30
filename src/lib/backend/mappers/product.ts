import { env } from '@/lib/env';
import {
  BranchAvailabilityDTO,
  CatalogProductDTO,
  CatalogRibbonDTO,
  OnlineVariantDTO,
  ProductDetailDTO,
} from '../contracts/storefront';
import { formatPaise } from '@/lib/utils/cn';

export interface ProductColorTheme {
  name: string;
  primaryHex: string;
  surfaceHex: string;
  borderHex: string;
  textHex: string;
  moodNote: string;
}

export interface ProductKeyActive {
  name: string;
  concentration?: string;
  description: string;
  ingredientSlug?: string;
}

export interface ProductPresentationVariant {
  /**
   * Variant ID to pass to /api/v1/storefront/cart/items (`variantId`).
   * For PARENT products this is `onlineVariantId || physicalVariantId`.
   * For SIMPLE products this is the OnlineVariant ID (if present) or undefined.
   */
  id?: string;
  title: string;
  sku: string;
  pricePaise: number;
  formattedPrice: string;
  compareAtPricePaise?: number;
  formattedCompareAtPrice?: string;
  inStock: boolean;
  availableQuantity: number;
  attributes: Record<string, string>;
}

export interface ProductPresentationModel {
  /** OnlineProductListing.id (passed as `listingId` to cart API) */
  id: string;
  productId?: string;
  slug: string;
  title: string;
  brand: string;
  category: string;
  productType: 'SIMPLE' | 'PARENT' | 'VARIANT';
  isParent: boolean;
  formattedPrice: string;
  rawPricePaise: number;
  pricePaise: number;
  formattedCompareAtPrice?: string;
  compareAtPricePaise?: number;
  discountPercentage?: number;
  badge?: string;
  ribbon?: CatalogRibbonDTO | null;
  inStock: boolean;
  availableStock: number;
  availableQuantity: number;
  image: string;
  heroImage: {
    url: string;
    alt: string;
  };
  gallery: Array<{
    id: string;
    url: string;
    alt: string;
  }>;
  frontLabel?: string;
  subtitle: string;
  shortDescription: string;
  descriptionHtml: string;
  concerns: string[];
  benefits: string[];
  keyActives: ProductKeyActive[];
  ingredients: string[];
  inci: string;
  howToUse: string[];
  suitableFor?: string;
  caution?: string;
  storage?: string;
  colorTheme: ProductColorTheme;
  branchAvailability: BranchAvailabilityDTO[];
  variants: ProductPresentationVariant[];
}

const DEFAULT_COLOR_THEME: ProductColorTheme = {
  name: 'Warm Ivory & Chocolate',
  primaryHex: '#5A3825',
  surfaceHex: '#F3ECE2',
  borderHex: '#DDD0C0',
  textHex: '#3D271D',
  moodNote: 'Thoughtful clinical skincare formulated for everyday balance.',
};

const FALLBACK_IMAGE = '/images/products/balancing-serum.jpg';

export function resolveStorefrontAssetUrl(url?: string | null): string {
  if (!url) return FALLBACK_IMAGE;
  const trimmed = url.trim();
  if (!trimmed) return FALLBACK_IMAGE;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  // Local storefront public assets remain root-relative
  if (trimmed.startsWith('/images/') || trimmed.startsWith('/icons/')) {
    return trimmed;
  }
  // Backend-hosted tenant or uploaded media assets resolve against API base URL
  if (trimmed.startsWith('/')) {
    return `${env.NEXT_PUBLIC_STOREFRONT_API_URL.replace(/\/$/, '')}${trimmed}`;
  }
  return trimmed;
}

function deriveColorTheme(
  specTheme: unknown,
  primaryColor?: string | null,
  primaryHex?: string | null,
  customAttrs?: Record<string, string>
): ProductColorTheme {
  if (specTheme && typeof specTheme === 'object') {
    const t = specTheme as Partial<ProductColorTheme>;
    if (t.name && t.primaryHex) {
      return {
        name: t.name,
        primaryHex: t.primaryHex,
        surfaceHex: t.surfaceHex || '#F3ECE2',
        borderHex: t.borderHex || '#DDD0C0',
        textHex: t.textHex || '#3D271D',
        moodNote: t.moodNote || DEFAULT_COLOR_THEME.moodNote,
      };
    }
  }

  if (primaryColor || primaryHex || customAttrs?.COLOR_SURFACE_HEX) {
    return {
      name: primaryColor || DEFAULT_COLOR_THEME.name,
      primaryHex: primaryHex || DEFAULT_COLOR_THEME.primaryHex,
      surfaceHex: customAttrs?.COLOR_SURFACE_HEX || DEFAULT_COLOR_THEME.surfaceHex,
      borderHex: customAttrs?.COLOR_BORDER_HEX || DEFAULT_COLOR_THEME.borderHex,
      textHex: customAttrs?.COLOR_TEXT_HEX || DEFAULT_COLOR_THEME.textHex,
      moodNote: customAttrs?.COLOR_MOOD_NOTE || DEFAULT_COLOR_THEME.moodNote,
    };
  }

  return DEFAULT_COLOR_THEME;
}

function mapOnlineVariants(
  variants: Array<OnlineVariantDTO | Record<string, any>>,
  listingInStock: boolean,
  listingStock: number
): ProductPresentationVariant[] {
  return (variants || [])
    .filter((v) => v.isActive !== false)
    .map((v) => {
      const pricePaise = Number(v.pricePaise || 0);
      const compareAt = v.compareAtPaise ? Number(v.compareAtPaise) : undefined;
      return {
        id: v.id,
        title: v.title || ('name' in v && typeof v.name === 'string' ? v.name : undefined) || 'Standard',
        sku: v.sku || '',
        pricePaise,
        formattedPrice: formatPaise(pricePaise),
        compareAtPricePaise: compareAt,
        formattedCompareAtPrice: compareAt ? formatPaise(compareAt) : undefined,
        inStock: listingInStock,
        availableQuantity: listingStock,
        attributes: (v.attributes as Record<string, string>) || {},
      };
    });
}

export function mapCatalogProductToPresentation(dto: CatalogProductDTO): ProductPresentationModel {
  const primaryImg = dto.images?.find((i) => i.isThumbnail) || dto.images?.[0];
  const heroUrl = resolveStorefrontAssetUrl(primaryImg?.url || dto.thumbnailUrl);
  const customAttrs = dto.customAttributes || {};
  const subtitle =
    customAttrs.SUBTITLE ||
    (dto.collections?.length ? dto.collections.join(' · ') : dto.category) ||
    'SAN ELYSIA Formulation';

  const concerns = customAttrs.CONCERNS
    ? customAttrs.CONCERNS.split(',').map((s) => s.trim()).filter(Boolean)
    : dto.collections || [];

  const pricePaise = Number(dto.pricePaise || 0);
  const compareAtPaise = dto.compareAtPricePaise ? Number(dto.compareAtPricePaise) : undefined;
  const gallery = (dto.images || []).map((img) => ({
    id: img.id,
    url: resolveStorefrontAssetUrl(img.url),
    alt: img.altText || dto.title,
  }));

  if (gallery.length === 0) {
    gallery.push({ id: 'hero-fallback', url: heroUrl, alt: dto.title });
  }

  return {
    id: dto.id,
    productId: dto.productId,
    slug: dto.slug,
    title: dto.title,
    brand: dto.brand || 'SAN ELYSIA',
    category: dto.storefrontCategory || dto.category || 'General',
    productType: dto.productType || (dto.isParent ? 'PARENT' : 'SIMPLE'),
    isParent: Boolean(dto.isParent || dto.productType === 'PARENT'),
    formattedPrice: formatPaise(pricePaise),
    rawPricePaise: pricePaise,
    pricePaise,
    formattedCompareAtPrice: compareAtPaise ? formatPaise(compareAtPaise) : undefined,
    compareAtPricePaise: compareAtPaise,
    discountPercentage: dto.discountPercent,
    badge: dto.ribbon?.label || dto.badge || undefined,
    ribbon: dto.ribbon || null,
    inStock: Boolean(dto.inStock),
    availableStock: dto.availableQuantity ?? 0,
    availableQuantity: dto.availableQuantity ?? 0,
    image: heroUrl,
    heroImage: {
      url: heroUrl,
      alt: primaryImg?.altText || dto.title,
    },
    gallery,
    frontLabel: customAttrs.FRONT_LABEL,
    subtitle,
    shortDescription: '',
    descriptionHtml: '',
    concerns,
    benefits: [],
    keyActives: [],
    ingredients: [],
    inci: '',
    howToUse: [],
    colorTheme: deriveColorTheme(undefined, dto.primaryColor, dto.colorHex, customAttrs),
    branchAvailability: [],
    variants: mapOnlineVariants(dto.variants || [], Boolean(dto.inStock), dto.availableQuantity ?? 0),
  };
}

export function mapProductDetailToPresentation(dto: ProductDetailDTO): ProductPresentationModel {
  const primaryImg = dto.images?.find((i) => i.isThumbnail) || dto.images?.[0];
  const heroUrl = resolveStorefrontAssetUrl(primaryImg?.url);
  const specs = (dto.specifications as Record<string, any>) || {};
  const pricePaise = Number(dto.pricePaise || 0);
  const compareAtPaise = dto.compareAtPricePaise ? Number(dto.compareAtPricePaise) : undefined;
  const isParent = Boolean(dto.isParent || dto.productType === 'PARENT');

  const gallery = (dto.images || []).map((img) => ({
    id: img.id,
    url: resolveStorefrontAssetUrl(img.url),
    alt: img.altText || dto.title,
  }));

  if (gallery.length === 0) {
    gallery.push({ id: 'hero-fallback', url: heroUrl, alt: dto.title });
  }

  let variants: ProductPresentationVariant[];
  if (isParent && dto.variants && dto.variants.length > 0) {
    variants = dto.variants.map((v) => {
      const vPrice = Number(v.pricePaise || pricePaise);
      const vCompare = v.compareAtPricePaise ? Number(v.compareAtPricePaise) : undefined;
      return {
        id: v.onlineVariantId || v.id,
        title: v.name,
        sku: v.sku,
        pricePaise: vPrice,
        formattedPrice: formatPaise(vPrice),
        compareAtPricePaise: vCompare,
        formattedCompareAtPrice: vCompare ? formatPaise(vCompare) : undefined,
        inStock: Boolean(v.inStock),
        availableQuantity: v.availableQuantity ?? 0,
        attributes: v.variantAttributes || {},
      };
    });
  } else if (dto.onlineVariants && dto.onlineVariants.length > 0) {
    variants = mapOnlineVariants(dto.onlineVariants, Boolean(dto.inStock), dto.availableQuantity ?? 0);
  } else {
    variants = [
      {
        id: undefined,
        title: typeof specs.packSize === 'string' ? specs.packSize : 'Standard',
        sku: dto.sku,
        pricePaise,
        formattedPrice: formatPaise(pricePaise),
        compareAtPricePaise: compareAtPaise,
        formattedCompareAtPrice: compareAtPaise ? formatPaise(compareAtPaise) : undefined,
        inStock: Boolean(dto.inStock),
        availableQuantity: dto.availableQuantity ?? 0,
        attributes: {},
      },
    ];
  }

  const highlights = Array.isArray(dto.highlights) ? dto.highlights : [];
  const keyActives = Array.isArray(specs.keyActives) ? (specs.keyActives as ProductKeyActive[]) : [];
  const ingredients = Array.isArray(specs.ingredients) ? (specs.ingredients as string[]) : [];
  const howToUse = Array.isArray(specs.howToUse) ? (specs.howToUse as string[]) : [];
  const concerns = Array.isArray(specs.concerns) ? (specs.concerns as string[]) : [];

  return {
    id: dto.id,
    productId: dto.productId,
    slug: dto.slug,
    title: dto.title,
    brand: dto.brand || 'SAN ELYSIA',
    category: dto.category || 'General',
    productType: dto.productType || (isParent ? 'PARENT' : 'SIMPLE'),
    isParent,
    formattedPrice: formatPaise(pricePaise),
    rawPricePaise: pricePaise,
    pricePaise,
    formattedCompareAtPrice: compareAtPaise ? formatPaise(compareAtPaise) : undefined,
    compareAtPricePaise: compareAtPaise,
    discountPercentage: dto.discountPercent,
    badge: dto.ribbon?.label || dto.badge || undefined,
    ribbon: dto.ribbon || null,
    inStock: Boolean(dto.inStock),
    availableStock: dto.availableQuantity ?? 0,
    availableQuantity: dto.availableQuantity ?? 0,
    image: heroUrl,
    heroImage: {
      url: heroUrl,
      alt: primaryImg?.altText || dto.title,
    },
    gallery,
    frontLabel: typeof specs.frontLabel === 'string' ? specs.frontLabel : undefined,
    subtitle: typeof specs.subtitle === 'string' ? specs.subtitle : dto.category || 'SAN ELYSIA Formulation',
    shortDescription: dto.shortDescription || '',
    descriptionHtml: dto.descriptionHtml || (dto.shortDescription ? `<p>${dto.shortDescription}</p>` : ''),
    concerns,
    benefits: highlights,
    keyActives,
    ingredients,
    inci: typeof specs.inci === 'string' ? specs.inci : '',
    howToUse,
    suitableFor: typeof specs.suitableFor === 'string' ? specs.suitableFor : undefined,
    caution: typeof specs.caution === 'string' ? specs.caution : undefined,
    storage: typeof specs.storage === 'string' ? specs.storage : undefined,
    colorTheme: deriveColorTheme(specs.colorTheme),
    branchAvailability: dto.branchAvailability || [],
    variants,
  };
}
