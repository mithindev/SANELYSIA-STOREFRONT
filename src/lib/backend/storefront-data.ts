import 'server-only';
import { backendClient } from './client';
import { StorefrontApiError } from './errors';
import { StorefrontInfoDTO, CatalogFacetSummaryDTO, PaginationDTO } from './contracts/storefront';
import {
  ProductPresentationModel,
  mapCatalogProductToPresentation,
  mapProductDetailToPresentation,
} from './mappers/product';

const MINIMAL_STORE_INFO: StorefrontInfoDTO = {
  orgId: 'sanelysia',
  storeName: 'SAN ELYSIA',
  tagline: 'Thoughtful Skincare for Everyday Glow',
  allowCod: false,
  allowOnlinePayment: true,
  pickupEnabled: false,
  deliveryEnabled: true,
  freeShippingThresholdPaise: 0,
  standardDeliveryFeePaise: 0,
  topCategories: [],
};

export async function getStorefrontInfoSafe(): Promise<StorefrontInfoDTO> {
  try {
    return await backendClient.getStoreInfo();
  } catch (err) {
    console.error('[storefront] Failed to fetch storefront info:', err);
    return MINIMAL_STORE_INFO;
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
  source: 'backend' | 'unavailable';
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
  } catch (err) {
    console.error('[storefront] Failed to fetch catalog:', err);
    return {
      items: [],
      source: 'unavailable',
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
    if (err instanceof StorefrontApiError && (err.status === 404 || err.code === 'NOT_FOUND')) {
      return null;
    }
    throw err;
  }
}
