import { CatalogView } from '@/features/catalog/catalog-view';
import { getStorefrontCatalogSafe, getStorefrontInfoSafe } from '@/lib/backend/storefront-data';

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    concern?: string;
    query?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const {
    category = 'all',
    concern = 'all',
    query = '',
    sort = 'featured',
    page = '1',
  } = await searchParams;

  const pageNum = Math.max(1, Number(page) || 1);

  const [catalogResult, storeInfo] = await Promise.all([
    getStorefrontCatalogSafe({
      category,
      concern,
      query,
      sort,
      page: pageNum,
      limit: 24,
    }),
    getStorefrontInfoSafe(),
  ]);

  const categories =
    storeInfo.topCategories && storeInfo.topCategories.length > 0
      ? storeInfo.topCategories.map((c) => ({
          value: c.filterType === 'ALL' ? 'all' : c.filterValue || c.slug,
          label: c.name,
        }))
      : [
          { value: 'all', label: 'All Products' },
          { value: 'serums', label: 'Targeted Serums' },
          { value: 'night-care', label: 'Night Care' },
          { value: 'bundles', label: 'Value Sets' },
        ];

  return (
    <CatalogView
      products={catalogResult.items}
      categories={categories}
      initialCategory={category}
      initialConcern={concern}
      initialQuery={query}
      initialSort={sort}
      totalCount={catalogResult.pagination?.total ?? catalogResult.items.length}
    />
  );
}
