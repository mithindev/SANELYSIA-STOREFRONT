import crypto from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { StorefrontApiError } from './errors';
import {
  mapCatalogProductToPresentation,
  mapProductDetailToPresentation,
} from './mappers/product';
import { CatalogProductDTO, ProductDetailDTO } from './contracts/storefront';
import { normalizeRevalidatePaths, verifyRevalidateSignature } from './revalidate';

describe('StorefrontApiError', () => {
  it('instantiates from standard backend error JSON', () => {
    const errorJson = {
      success: false,
      error: 'OUT_OF_STOCK',
      message: 'Product variant is depleted across all branches',
    };
    const err = StorefrontApiError.fromResponse(400, errorJson);
    expect(err.code).toBe('OUT_OF_STOCK');
    expect(err.status).toBe(400);
    expect(err.message).toBe('Product variant is depleted across all branches');
  });

  it('creates network error', () => {
    const err = StorefrontApiError.networkError(new Error('Connection refused'));
    expect(err.code).toBe('NETWORK_ERROR');
    expect(err.status).toBe(0);
  });
});

describe('product mappers', () => {
  it('transforms CatalogProductDTO into presentation model with custom attributes', () => {
    const mockDto: CatalogProductDTO = {
      id: 'prod-123',
      slug: 'san-elysia-balancing-serum',
      title: 'San Elysia Niacinamide 12% Balancing Serum',
      sku: 'SAN-SERUM-100',
      brand: 'SAN ELYSIA',
      category: 'serums',
      pricePaise: 69900,
      compareAtPricePaise: 89900,
      discountPercent: 22,
      badge: 'TRENDING',
      isFeatured: true,
      inStock: true,
      availableQuantity: 49,
      thumbnailUrl: '/images/products/san-elysia-serum.jpg',
      customAttributes: {
        SUBTITLE: 'Niacinamide 12% + Zinc PCA 1%',
        COLOR_SURFACE_HEX: '#EEF5F0',
      },
      primaryColor: 'Green',
      colorHex: '#5B8A68',
      images: [
        {
          id: 'img-1',
          url: '/images/products/san-elysia-serum.jpg',
          altText: 'San Elysia Serum',
          isThumbnail: true,
        },
      ],
      variants: [
        {
          id: 'var-1',
          title: '100ml',
          sku: 'SAN-SERUM-100',
          pricePaise: 69900,
          compareAtPaise: 89900,
          attributes: { Volume: '100ml' },
          isActive: true,
        },
      ],
    };

    const model = mapCatalogProductToPresentation(mockDto);
    expect(model.id).toBe('prod-123');
    expect(model.formattedPrice).toBe('₹699');
    expect(model.formattedCompareAtPrice).toBe('₹899');
    expect(model.inStock).toBe(true);
    expect(model.availableStock).toBe(49);
    expect(model.subtitle).toBe('Niacinamide 12% + Zinc PCA 1%');
    expect(model.colorTheme.name).toBe('Green');
    expect(model.variants[0].formattedPrice).toBe('₹699');
  });

  it('transforms ProductDetailDTO including skincare specifications and onlineVariants', () => {
    const detailDto: ProductDetailDTO = {
      id: 'listing-1',
      productId: 'prod-1',
      slug: 'balancing-serum',
      title: 'Balancing Serum',
      originalName: 'Balancing Serum',
      sku: 'SAN-BAL-030',
      brand: 'SAN ELYSIA',
      category: 'Targeted Serums',
      productType: 'SIMPLE',
      pricePaise: 145000,
      isFeatured: true,
      inStock: true,
      availableQuantity: 49,
      highlights: ['Helps balance excess oil'],
      specifications: {
        frontLabel: 'NIACINAMIDE 12%',
        subtitle: 'Niacinamide 12% + Zinc PCA 1%',
        inci: 'Aqua, Niacinamide 12%',
        howToUse: ['Apply 2-3 drops'],
      },
      branchAvailability: [{ shopId: 's1', shopName: 'Studio', inStock: true, quantity: 49 }],
      images: [{ id: 'i1', url: '/images/products/balancing-serum.jpg', isThumbnail: true }],
      variants: [],
      onlineVariants: [
        {
          id: 'ov-1',
          title: '30 ml Dropper Bottle',
          sku: 'SAN-BAL-030',
          pricePaise: 145000,
          attributes: { Size: '30 ml Dropper Bottle' },
          isActive: true,
        },
      ],
    };

    const model = mapProductDetailToPresentation(detailDto);
    expect(model.inci).toBe('Aqua, Niacinamide 12%');
    expect(model.benefits).toEqual(['Helps balance excess oil']);
    expect(model.variants[0].id).toBe('ov-1');
    expect(model.variants[0].title).toBe('30 ml Dropper Bottle');
  });
});

describe('revalidation webhook verification', () => {
  it('validates valid HMAC-SHA256 signatures and rejects tampered payloads', () => {
    const secret = 'test_secret';
    const rawBody = JSON.stringify({ event: 'PRODUCT_UPDATED', paths: ['/products/balancing-serum'] });
    const ts = '1700000000000';
    const sig = crypto.createHmac('sha256', secret).update(`${ts}.${rawBody}`).digest('hex');

    expect(
      verifyRevalidateSignature({
        rawBody,
        timestamp: ts,
        signature: sig,
        secret,
        nowMs: Number(ts) + 1000,
      })
    ).toEqual({ valid: true });

    expect(
      verifyRevalidateSignature({
        rawBody: rawBody + 'x',
        timestamp: ts,
        signature: sig,
        secret,
        nowMs: Number(ts) + 1000,
      }).valid
    ).toBe(false);
  });

  it('normalizes backend /products/:slug paths to /product/:slug', () => {
    const paths = normalizeRevalidatePaths(['/products/balancing-serum']);
    expect(paths).toContain('/');
    expect(paths).toContain('/shop');
    expect(paths).toContain('/product/balancing-serum');
  });
});
