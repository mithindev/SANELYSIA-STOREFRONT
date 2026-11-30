import { ReviewsView } from '@/features/reviews/reviews-view';
import { getStorefrontCatalogSafe } from '@/lib/backend/storefront-data';

export const revalidate = 60;

export default async function ReviewsPage() {
  const { items } = await getStorefrontCatalogSafe({ limit: 24 });
  return <ReviewsView products={items} />;
}
