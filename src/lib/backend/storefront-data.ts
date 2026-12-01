import 'server-only';
import { backendClient } from './client';
import { StorefrontInfoDTO, CatalogFacetSummaryDTO, PaginationDTO } from './contracts/storefront';
import {
  ProductPresentationModel,
  mapCatalogProductToPresentation,
  mapProductDetailToPresentation,
} from './mappers/product';
import { StorefrontApiError } from './errors';
import { catalogProducts } from '@/data/catalog';

const DEFAULT_STORE_INFO: StorefrontInfoDTO = {
  orgId: 'sanelysia',
  storeName: 'SAN ELYSIA',
  tagline: 'Thoughtful Skincare for Everyday Glow',
  phone: '+91 98765 43210',
  email: 'contactus@sanelysia.com',
  bannerAnnouncement: 'Free shipping across India on orders over ₹2,500',
  heroHeadline: 'Feel balanced. Glow naturally.',
  heroDescription:
    'Four targeted serums and an overnight cream made with Niacinamide, Vitamin C, Kojic Acid, and Sepiwhite™ to help with dark spots, oil control, and uneven tone.',
  allowCod: true,
  allowOnlinePayment: true,
  pickupEnabled: false,
  deliveryEnabled: true,
  freeShippingThresholdPaise: 250000,
  standardDeliveryFeePaise: 15000,
  topCategories: [
    { id: 'all', name: 'All Products', navLabel: 'ALL PRODUCTS', slug: 'all', filterType: 'ALL', isHighlighted: false, sortOrder: 0, isActive: true },
    { id: 'serums', name: 'Targeted Serums', navLabel: 'TARGETED SERUMS', slug: 'serums', filterType: 'CATEGORY', filterValue: 'serums', isHighlighted: false, sortOrder: 1, isActive: true },
    { id: 'night-care', name: 'Night Care', navLabel: 'NIGHT CARE', slug: 'night-care', filterType: 'CATEGORY', filterValue: 'night-care', isHighlighted: false, sortOrder: 2, isActive: true },
    { id: 'bundles', name: 'Value Sets', navLabel: 'VALUE SETS', slug: 'bundles', filterType: 'CATEGORY', filterValue: 'bundles', isHighlighted: false, sortOrder: 3, isActive: true },
  ],
};

function staticFallbackToPresentation(): ProductPresentationModel[] {
  return catalogProducts.map((item) => ({
    id: item.id,
    productId: item.id,
    slug: item.slug,
    title: item.title,
    brand: item.brand,
    category: item.category,
    productType: 'SIMPLE',
    isParent: false,
    formattedPrice: item.formattedPrice,
    rawPricePaise: item.pricePaise,
    pricePaise: item.pricePaise,
    formattedCompareAtPrice: item.formattedCompareAtPrice,
    compareAtPricePaise: item.compareAtPricePaise,
    badge: item.badge,
    ribbon: null,
    inStock: item.inStock,
    availableStock: item.availableQuantity,
    availableQuantity: item.availableQuantity,
    image: item.image,
    heroImage: { url: item.image, alt: item.title },
    gallery: item.gallery.map((url, idx) => ({ id: `${item.id}-img-${idx}`, url, alt: item.title })),
    frontLabel: item.frontLabel,
    subtitle: item.subtitle,
    shortDescription: item.shortDescription,
    descriptionHtml: item.descriptionHtml,
    concerns: item.concerns,
    benefits: item.benefits,
    keyActives: item.keyActives,
    ingredients: item.ingredients,
    inci: item.inci,
    howToUse: item.howToUse,
    suitableFor: item.suitableFor,
    caution: item.caution,
    storage: item.storage,
    colorTheme: item.colorTheme,
    branchAvailability: [],
    variants: item.variants.map((v) => ({
      id: v.id,
      title: v.title,
      sku: item.slug.toUpperCase(),
      pricePaise: v.pricePaise,
      formattedPrice: v.formattedPrice,
      inStock: item.inStock,
      availableQuantity: item.availableQuantity,
      attributes: {},
    })),
  }));
}

export async function getStorefrontInfoSafe(): Promise<StorefrontInfoDTO> {
  try {
    return await backendClient.getStoreInfo();
  } catch {
    return DEFAULT_STORE_INFO;
  }
}

export async function getStorefrontCatalogSafe(params: {
  query?: string;
  category?: string;
  concern?: string;
  sort?: string;
  page?: number;
  limit?: number;
} = {}): Promise<{
  items: ProductPresentationModel[];
  pagination?: PaginationDTO;
  facets?: CatalogFacetSummaryDTO;
  source: 'backend' | 'fallback';
}> {
  try {
    const res = await backendClient.getCatalog({
      query: params.query,
      category: params.category,
      concern: params.concern,
      sort: params.sort,
      page: params.page,
      limit: params.limit ?? 24,
    });
    return {
      items: (res.data || []).map(mapCatalogProductToPresentation),
      pagination: res.pagination,
      facets: res.facets,
      source: 'backend',
    };
  } catch {
    // Graceful fallback only when backend is unreachable (e.g., isolated static build)
    const fallback = staticFallbackToPresentation().filter((item) => {
      const catOk = !params.category || params.category === 'all' || item.category === params.category;
      const concernOk =
        !params.concern || params.concern === 'all' || item.concerns.includes(params.concern);
      const q = params.query?.trim().toLowerCase();
      const queryOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q);
      return catOk && concernOk && queryOk;
    });
    return {
      items: params.limit ? fallback.slice(0, params.limit) : fallback,
      source: 'fallback',
    };
  }
}

export async function getStorefrontProductSafe(
  slug: string
): Promise<ProductPresentationModel | null> {
  try {
    const dto = await backendClient.getProductBySlug(slug);
    return mapProductDetailToPresentation(dto);
  } catch (err) {
    if (err instanceof StorefrontApiError && err.code === 'NOT_FOUND') {
      return null;
    }
    if (err instanceof StorefrontApiError && err.status === 404) {
      return null;
    }
    const fallback = staticFallbackToPresentation().find((p) => p.slug === slug);
    return fallback || null;
  }
}
