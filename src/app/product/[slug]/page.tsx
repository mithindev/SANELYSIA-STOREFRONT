import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailView } from '@/features/product/product-detail-view';
import { getStorefrontCatalogSafe, getStorefrontProductSafe } from '@/lib/backend/storefront-data';

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductSafe(slug);
  if (!product) {
    return { title: 'Product Not Found' };
  }

  return {
    title: product.title,
    description: product.shortDescription || product.subtitle,
    openGraph: {
      title: `${product.title} | SAN ELYSIA`,
      description: product.shortDescription || product.subtitle,
      images: product.image ? [{ url: product.image, alt: product.title }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const [product, relatedCatalog] = await Promise.all([
    getStorefrontProductSafe(slug),
    getStorefrontCatalogSafe({ limit: 5, sort: 'featured' }),
  ]);

  if (!product) {
    notFound();
  }

  const relatedProducts = relatedCatalog.items
    .filter((p) => p.id !== product.id && p.slug !== product.slug)
    .slice(0, 4);

  return <ProductDetailView product={product} relatedProducts={relatedProducts} />;
}
