import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { catalogProducts, ProductItem } from './catalog';
import { ingredients } from './ingredients';
import { ProductDetailView } from '@/features/product/product-detail-view';
import { CartProvider, useCart } from '@/components/cart/cart-context';
import { ProductPresentationModel } from '@/lib/backend/mappers/product';

function toPresentation(item: ProductItem): ProductPresentationModel {
  return {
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
    inStock: item.inStock,
    availableStock: item.availableQuantity,
    availableQuantity: item.availableQuantity,
    image: item.image,
    heroImage: { url: item.image, alt: item.title },
    gallery: item.gallery.map((url, idx) => ({ id: `${item.id}-${idx}`, url, alt: item.title })),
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
  };
}

function VariantCartProbe({ product }: { product: ProductPresentationModel }) {
  const { addItem, items, formattedTotal } = useCart();
  const variant = product.variants[0];
  return (
    <div>
      <button type="button" onClick={() => void addItem(product, variant.id, 2)}>
        Add Probe
      </button>
      <span data-testid="total">{formattedTotal}</span>
      <span data-testid="count">{items.reduce((s, i) => s + i.quantity, 0)}</span>
    </div>
  );
}

describe('PDF-aligned catalog and ingredient data integrity', () => {
  const requiredSlugs = [
    'balancing-serum',
    'sepiwhite-serum',
    'clear-tone-serum',
    'lumivitac-serum',
    'night-cream',
  ];

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
        if (url === '/api/storefront/cart/items' && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: {
                id: 'cart-1',
                sessionToken: 'ses_test',
                itemsCount: 2,
                items: [
                  {
                    id: 'line-1',
                    listingId: 'prod_probe',
                    variantId: 'v2',
                    productId: 'prod_probe',
                    name: 'Balancing Serum · 50 ml Variant',
                    sku: 'BAL-50',
                    quantity: 2,
                    unitPricePaise: 245000,
                    totalPaise: 490000,
                  },
                ],
                subtotalPaise: 490000,
                discountPaise: 0,
                shippingFeePaise: 0,
                freeShippingThresholdPaise: 250000,
                amountNeededForFreeShippingPaise: 0,
                totalPaise: 490000,
              },
            }),
          };
        }
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              id: 'cart-1',
              sessionToken: 'ses_test',
              itemsCount: 0,
              items: [],
              subtotalPaise: 0,
              discountPaise: 0,
              shippingFeePaise: 0,
              freeShippingThresholdPaise: 250000,
              amountNeededForFreeShippingPaise: 250000,
              totalPaise: 0,
            },
          }),
        };
      })
    );
  });

  it('contains all 5 PDF formulations with complete INCI, benefits, and color themes', () => {
    const slugs = catalogProducts.map((p) => p.slug);
    for (const slug of requiredSlugs) {
      expect(slugs).toContain(slug);
      const product = catalogProducts.find((p) => p.slug === slug)!;
      expect(product.benefits.length).toBeGreaterThanOrEqual(4);
      expect(product.keyActives.length).toBeGreaterThanOrEqual(5);
      expect(product.inci.length).toBeGreaterThan(20);
      expect(product.howToUse.length).toBeGreaterThanOrEqual(3);
      expect(product.colorTheme.name).toBeTruthy();
      expect(product.colorTheme.primaryHex).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it('links every keyActive ingredientSlug and ingredient foundInSlugs cleanly', () => {
    const ingredientSlugs = new Set(ingredients.map((i) => i.slug));
    const productSlugs = new Set(catalogProducts.map((p) => p.slug));

    for (const product of catalogProducts) {
      for (const active of product.keyActives) {
        if (active.ingredientSlug) {
          expect(ingredientSlugs.has(active.ingredientSlug)).toBe(true);
        }
      }
    }

    for (const ingredient of ingredients) {
      expect(ingredient.foundInSlugs.length).toBeGreaterThan(0);
      for (const slug of ingredient.foundInSlugs) {
        expect(productSlugs.has(slug)).toBe(true);
      }
    }
  });

  it('ensures all referenced product image assets exist on disk', () => {
    for (const product of catalogProducts) {
      for (const imgPath of [product.image, ...product.gallery]) {
        const diskPath = path.join(process.cwd(), 'public', imgPath.replace(/^\//, ''));
        expect(fs.existsSync(diskPath)).toBe(true);
      }
    }
  });

  it('renders full INCI, benefits, and color theme on ProductDetailView', () => {
    const clearTone = toPresentation(catalogProducts.find((p) => p.slug === 'clear-tone-serum')!);
    render(
      <CartProvider>
        <ProductDetailView product={clearTone} />
      </CartProvider>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Clear Tone' })).toBeInTheDocument();
    expect(screen.getByText(/Signature Palette: Beige \+ Champagne/i)).toBeInTheDocument();
    expect(screen.getByText(clearTone.inci)).toBeInTheDocument();
    expect(screen.getByText(clearTone.benefits[0])).toBeInTheDocument();
  });

  it('syncs server-authoritative cart totals when adding via BFF', async () => {
    const mockMultiVariant = toPresentation({
      ...catalogProducts[0],
      id: 'prod_probe',
      variants: [
        { id: 'v2', title: '50 ml Variant', pricePaise: 245000, formattedPrice: '₹2,450' },
      ],
    });

    render(
      <CartProvider>
        <VariantCartProbe product={mockMultiVariant} />
      </CartProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add Probe' }));
    await waitFor(() => {
      expect(screen.getByTestId('count').textContent).toBe('2');
      expect(screen.getByTestId('total').textContent).toBe('₹4,900');
    });
  });
});
