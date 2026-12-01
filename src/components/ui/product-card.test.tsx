import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductCard } from './product-card';
import { CartProvider } from '@/components/cart/cart-context';
import { ProductPresentationModel } from '@/lib/backend/mappers/product';

const sampleProduct: ProductPresentationModel = {
  id: '0f371afc-0fa1-43e5-b23a-e4d777ec989a',
  productId: 'prod-balancing',
  slug: 'balancing-serum',
  title: 'Balancing Serum',
  brand: 'SAN ELYSIA',
  category: 'serums',
  productType: 'SIMPLE',
  isParent: false,
  formattedPrice: '₹1,450',
  rawPricePaise: 145000,
  pricePaise: 145000,
  badge: 'BESTSELLER',
  inStock: true,
  availableStock: 49,
  availableQuantity: 49,
  image: '/images/products/balancing-serum.jpg',
  heroImage: { url: '/images/products/balancing-serum.jpg', alt: 'Balancing Serum' },
  gallery: [{ id: 'img-1', url: '/images/products/balancing-serum.jpg', alt: 'Balancing Serum' }],
  subtitle: 'Niacinamide 12% + Zinc PCA 1% + Alpha Arbutin 0.5%',
  shortDescription: 'Oil control and pore care.',
  descriptionHtml: '<p>Oil control and pore care.</p>',
  concerns: ['oil-control'],
  benefits: ['Helps balance excess oil'],
  keyActives: [],
  ingredients: [],
  inci: 'Aqua, Niacinamide',
  howToUse: ['Apply 2-3 drops'],
  colorTheme: {
    name: 'Green',
    primaryHex: '#5B8A68',
    surfaceHex: '#EEF5F0',
    borderHex: '#C7DEC9',
    textHex: '#2F5239',
    moodNote: 'Soothing skin balance',
  },
  branchAvailability: [],
  variants: [
    {
      id: 'var-1',
      title: '30 ml Dropper Bottle',
      sku: 'SAN-BAL-030',
      pricePaise: 145000,
      formattedPrice: '₹1,450',
      inStock: true,
      availableQuantity: 49,
      attributes: { Size: '30 ml Dropper Bottle' },
    },
  ],
};

describe('ProductCard component', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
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
      })
    );
  });

  it('renders product title, subtitle, editorial badge, and formatted price without color swatch pill', () => {
    render(
      <CartProvider>
        <ProductCard product={sampleProduct} index={0} />
      </CartProvider>
    );

    expect(screen.getByText(sampleProduct.title)).toBeInTheDocument();
    expect(screen.getByText(sampleProduct.subtitle)).toBeInTheDocument();
    expect(screen.getByText(sampleProduct.badge!)).toBeInTheDocument();
    expect(screen.queryByText(sampleProduct.colorTheme.name)).not.toBeInTheDocument();
    expect(screen.getAllByText(sampleProduct.formattedPrice).length).toBeGreaterThanOrEqual(1);
  });

  it('renders the quick add button for in-stock products', () => {
    render(
      <CartProvider>
        <ProductCard product={sampleProduct} index={0} />
      </CartProvider>
    );

    expect(screen.getByRole('button', { name: /Quick add/i })).toBeInTheDocument();
  });
});
