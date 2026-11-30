import { SkinQuizView } from '@/features/quiz/skin-quiz-view';
import { getStorefrontCatalogSafe } from '@/lib/backend/storefront-data';

export const revalidate = 60;

export default async function QuizPage() {
  const { items } = await getStorefrontCatalogSafe({ limit: 24 });
  return <SkinQuizView products={items} />;
}
