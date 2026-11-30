import { catalogProducts, type ProductItem } from '@/data/catalog';

export type IngredientArtKind =
  | 'photo'
  | 'kojic-rice'
  | 'azelaic-grain'
  | 'licorice-root'
  | 'salicylic-willow'
  | 'aloe-cucumber'
  | 'pea-quinoa'
  | 'sweet-almond'
  | 'hyaluronic-drop';

export type StoryThemeKind =
  | 'sage-botanical'
  | 'citrus-amber'
  | 'lavender-pearl'
  | 'cream-mineral';

export interface StoryThemeSpec {
  themeKind: StoryThemeKind;
  primaryHex: string;
  secondaryHex: string;
  deepHex: string;
  motifLabel: string;
  radialGlowCss: string;
}

export interface HeroIngredientCardSpec {
  id: string;
  name: string;
  concentration?: string;
  actionTag: string;
  benefit: string;
  ingredientSlug: string;
  artKind: IngredientArtKind;
  imageSrc?: string;
  accentHex: string;
}

export interface HeroBottleSpec {
  slug: string;
  productId: string;
  title: string;
  packagingLabel: string;
  volumeLabel: string;
  formattedPrice: string;
  formulaSummary: string;
  cutoutSrc: string;
  cutoutWidth: number;
  cutoutHeight: number;
  auraHex: string;
  splashHueTint: string;
  storyTheme: StoryThemeSpec;
  /** Percentage coordinates locked to the 1024x682 (3:2) botanical environment stage */
  restLayout: {
    leftPercent: number;
    bottomPercent: number;
    heightPercent: number;
    zIndex: number;
  };
  /** 4 curated active ingredient callouts grounded in verified catalog formula data */
  splashIngredients: [
    HeroIngredientCardSpec,
    HeroIngredientCardSpec,
    HeroIngredientCardSpec,
    HeroIngredientCardSpec,
  ];
}

export interface HeroConcernCardSpec {
  id: string;
  labelLine1: string;
  labelLine2?: string;
  imageSrc: string;
  alt: string;
  targetProductSlug: string;
  reticuleOffset: { cx: number; cy: number; r: number };
}

function getCatalogProductOrThrow(slug: string): ProductItem {
  const product = catalogProducts.find((item) => item.slug === slug);
  if (!product) {
    throw new Error(`Missing hero catalog product for slug "${slug}"`);
  }
  return product;
}

function getActiveDescription(
  product: ProductItem,
  ingredientSlug: string,
  fallback: string
): string {
  const active = product.keyActives.find((item) => item.ingredientSlug === ingredientSlug);
  return active?.description ?? fallback;
}

function getVolumeBadge(product: ProductItem): string {
  const variantTitle = product.variants[0]?.title ?? '';
  const match = variantTitle.match(/\d+\s*ml/i);
  return match ? match[0].toUpperCase() : '30 ML';
}

const balancingCatalog = getCatalogProductOrThrow('balancing-serum');
const lumiCatalog = getCatalogProductOrThrow('lumivitac-serum');
const sepiwhiteCatalog = getCatalogProductOrThrow('sepiwhite-serum');
const clearToneCatalog = getCatalogProductOrThrow('clear-tone-serum');

export const HERO_MASTER_FALLBACK_SRC = '/images/hero/master-collection.png';
export const HERO_ENVIRONMENT_BG_SRC = '/images/hero/stage/environment-bg.png';
export const HERO_ENVIRONMENT_FG_SRC = '/images/hero/stage/environment-fg.png';

export const HERO_BOTTLE_SPECS: HeroBottleSpec[] = [
  {
    slug: balancingCatalog.slug,
    productId: balancingCatalog.id,
    title: balancingCatalog.title,
    packagingLabel: balancingCatalog.subtitle ?? 'Niacinamide 12% + Zinc 1%',
    volumeLabel: getVolumeBadge(balancingCatalog),
    formattedPrice: balancingCatalog.formattedPrice,
    formulaSummary: balancingCatalog.shortDescription,
    cutoutSrc: '/images/hero/bottles/balancing-serum.png',
    cutoutWidth: 283,
    cutoutHeight: 902,
    auraHex: '#5B8A68',
    splashHueTint: 'rgba(91, 138, 104, 0.20)',
    storyTheme: {
      themeKind: 'sage-botanical',
      primaryHex: '#5B8A68',
      secondaryHex: '#EBF4EE',
      deepHex: '#2F5239',
      motifLabel: 'Sage Green Botanicals & Dew Drops',
      radialGlowCss:
        'radial-gradient(ellipse 68% 60% at 50% 48%, rgba(91, 138, 104, 0.22) 0%, rgba(235, 244, 238, 0.42) 44%, rgba(250, 247, 242, 0) 76%)',
    },
    restLayout: {
      leftPercent: 24.4,
      bottomPercent: 17.2,
      heightPercent: 63.0,
      zIndex: 20,
    },
    splashIngredients: [
      {
        id: 'bal-niacinamide',
        name: 'Niacinamide',
        concentration: '12%',
        actionTag: 'REFINES PORES',
        benefit: getActiveDescription(
          balancingCatalog,
          'niacinamide',
          'Helps reduce blemishes, minimize the appearance of pores, and improve uneven skin tone.'
        ),
        ingredientSlug: 'niacinamide',
        artKind: 'photo',
        imageSrc: '/images/ingredients/niacinamide.jpg',
        accentHex: '#5B8A68',
      },
      {
        id: 'bal-zinc',
        name: 'Zinc PCA',
        concentration: '1%',
        actionTag: 'BALANCES OIL',
        benefit: getActiveDescription(
          balancingCatalog,
          'zinc-pca',
          'Helps control excess oil and reduce the appearance of acne and blemishes.'
        ),
        ingredientSlug: 'zinc-pca',
        artKind: 'photo',
        imageSrc: '/images/ingredients/zinc-pca.jpg',
        accentHex: '#5B8A68',
      },
      {
        id: 'bal-salicylic',
        name: 'Salicylic Acid',
        concentration: '0.5%',
        actionTag: 'SMOOTHES TEXTURE',
        benefit: getActiveDescription(
          balancingCatalog,
          'salicylic-acid',
          'Helps exfoliate dead skin cells and improve skin texture for smoother-looking skin.'
        ),
        ingredientSlug: 'salicylic-acid',
        artKind: 'salicylic-willow',
        accentHex: '#4E7D5B',
      },
      {
        id: 'bal-aloe',
        name: 'Aloe & Cucumber',
        actionTag: 'SOOTHES BARRIER',
        benefit: getActiveDescription(
          balancingCatalog,
          'aloe-cucumber-soothers',
          'Helps soothe, refresh, and hydrate the skin.'
        ),
        ingredientSlug: 'aloe-cucumber-soothers',
        artKind: 'aloe-cucumber',
        accentHex: '#6F9F7B',
      },
    ],
  },
  {
    slug: lumiCatalog.slug,
    productId: lumiCatalog.id,
    title: lumiCatalog.title,
    packagingLabel: lumiCatalog.subtitle ?? 'Vitamin C 10% + Glutathione',
    volumeLabel: getVolumeBadge(lumiCatalog),
    formattedPrice: lumiCatalog.formattedPrice,
    formulaSummary: lumiCatalog.shortDescription,
    cutoutSrc: '/images/hero/bottles/lumivita-c.png',
    cutoutWidth: 270,
    cutoutHeight: 766,
    auraHex: '#D97228',
    splashHueTint: 'rgba(217, 114, 40, 0.22)',
    storyTheme: {
      themeKind: 'citrus-amber',
      primaryHex: '#D97228',
      secondaryHex: '#FDF1E3',
      deepHex: '#8C4311',
      motifLabel: 'Citrus Forms & Champagne Drops',
      radialGlowCss:
        'radial-gradient(ellipse 68% 60% at 50% 48%, rgba(217, 114, 40, 0.22) 0%, rgba(248, 224, 186, 0.45) 42%, rgba(250, 247, 242, 0) 76%)',
    },
    restLayout: {
      leftPercent: 45.0,
      bottomPercent: 36.6,
      heightPercent: 60.0,
      zIndex: 16,
    },
    splashIngredients: [
      {
        id: 'lumi-vitc',
        name: 'Vitamin C',
        concentration: '10%',
        actionTag: 'BRIGHTENS',
        benefit: getActiveDescription(
          lumiCatalog,
          'vitamin-c',
          'Helps brighten the skin, reduce the appearance of dark spots, and provide antioxidant protection.'
        ),
        ingredientSlug: 'vitamin-c',
        artKind: 'photo',
        imageSrc: '/images/ingredients/vitamin-c.jpg',
        accentHex: '#D97228',
      },
      {
        id: 'lumi-glutathione',
        name: 'Glutathione',
        actionTag: 'RADIANCE SHIELD',
        benefit: getActiveDescription(
          lumiCatalog,
          'glutathione',
          'Provides antioxidant benefits and helps promote brighter, radiant-looking skin.'
        ),
        ingredientSlug: 'glutathione',
        artKind: 'photo',
        imageSrc: '/images/ingredients/glutathione.jpg',
        accentHex: '#D2984A',
      },
      {
        id: 'lumi-arbutin',
        name: 'Alpha Arbutin',
        concentration: '2%',
        actionTag: 'EVENS TONE',
        benefit: getActiveDescription(
          lumiCatalog,
          'alpha-arbutin',
          'Helps reduce the appearance of pigmentation and dark spots for a brighter complexion.'
        ),
        ingredientSlug: 'alpha-arbutin',
        artKind: 'photo',
        imageSrc: '/images/ingredients/alpha-arbutin.jpg',
        accentHex: '#C57B3A',
      },
      {
        id: 'lumi-greentea',
        name: 'Green Tea',
        actionTag: 'CALMS REDNESS',
        benefit: getActiveDescription(
          lumiCatalog,
          'green-tea-camellia',
          'Helps soothe the skin, reduce the appearance of redness, and protect against environmental stressors.'
        ),
        ingredientSlug: 'green-tea-camellia',
        artKind: 'photo',
        imageSrc: '/images/ingredients/green-tea.jpg',
        accentHex: '#5B8A68',
      },
    ],
  },
  {
    slug: sepiwhiteCatalog.slug,
    productId: sepiwhiteCatalog.id,
    title: sepiwhiteCatalog.title,
    packagingLabel: sepiwhiteCatalog.subtitle ?? 'Sepiwhite™ + Alpha Arbutin',
    volumeLabel: getVolumeBadge(sepiwhiteCatalog),
    formattedPrice: sepiwhiteCatalog.formattedPrice,
    formulaSummary: sepiwhiteCatalog.shortDescription,
    cutoutSrc: '/images/hero/bottles/sepiwhite-serum.png',
    cutoutWidth: 223,
    cutoutHeight: 635,
    auraHex: '#8C6BA8',
    splashHueTint: 'rgba(140, 107, 168, 0.22)',
    storyTheme: {
      themeKind: 'lavender-pearl',
      primaryHex: '#8C6BA8',
      secondaryHex: '#F4EEF9',
      deepHex: '#4E3766',
      motifLabel: 'French Lavender & Pearlescent Calm',
      radialGlowCss:
        'radial-gradient(ellipse 68% 60% at 50% 48%, rgba(140, 107, 168, 0.22) 0%, rgba(244, 238, 249, 0.5) 45%, rgba(250, 247, 242, 0) 76%)',
    },
    restLayout: {
      leftPercent: 61.6,
      bottomPercent: 15.0,
      heightPercent: 62.0,
      zIndex: 22,
    },
    splashIngredients: [
      {
        id: 'sepi-sepiwhite',
        name: 'Sepiwhite™',
        actionTag: 'TARGETS SPOTS',
        benefit: getActiveDescription(
          sepiwhiteCatalog,
          'sepiwhite',
          'Helps reduce the appearance of dark spots and promote an even-looking complexion.'
        ),
        ingredientSlug: 'sepiwhite',
        artKind: 'photo',
        imageSrc: '/images/ingredients/sepiwhite.jpg',
        accentHex: '#8C6BA8',
      },
      {
        id: 'sepi-arbutin',
        name: 'Alpha Arbutin',
        actionTag: 'EVEN TONE',
        benefit: getActiveDescription(
          sepiwhiteCatalog,
          'alpha-arbutin',
          'Helps improve the appearance of pigmentation and dark spots.'
        ),
        ingredientSlug: 'alpha-arbutin',
        artKind: 'photo',
        imageSrc: '/images/ingredients/alpha-arbutin.jpg',
        accentHex: '#8C6BA8',
      },
      {
        id: 'sepi-pea',
        name: 'Pea & Quinoa',
        actionTag: 'FIRMS & NOURISHES',
        benefit: getActiveDescription(
          sepiwhiteCatalog,
          'pea-quinoa-extracts',
          'Helps support skin firmness and nourish hydration for a supple appearance.'
        ),
        ingredientSlug: 'pea-quinoa-extracts',
        artKind: 'pea-quinoa',
        accentHex: '#7B689E',
      },
      {
        id: 'sepi-licorice',
        name: 'Licorice Root',
        actionTag: 'CALMS TONE',
        benefit: getActiveDescription(
          sepiwhiteCatalog,
          'licorice-extract',
          'Helps soothe the skin and brighten the appearance of uneven skin tone.'
        ),
        ingredientSlug: 'licorice-extract',
        artKind: 'licorice-root',
        accentHex: '#A187B8',
      },
    ],
  },
  {
    slug: clearToneCatalog.slug,
    productId: clearToneCatalog.id,
    title: clearToneCatalog.title,
    packagingLabel: clearToneCatalog.subtitle ?? 'Kojic Acid 2% + Azelaic Acid',
    volumeLabel: getVolumeBadge(clearToneCatalog),
    formattedPrice: clearToneCatalog.formattedPrice,
    formulaSummary: clearToneCatalog.shortDescription,
    cutoutSrc: '/images/hero/bottles/clear-tone-serum.png',
    cutoutWidth: 270,
    cutoutHeight: 765,
    auraHex: '#C29F6D',
    splashHueTint: 'rgba(194, 159, 109, 0.24)',
    storyTheme: {
      themeKind: 'cream-mineral',
      primaryHex: '#C29F6D',
      secondaryHex: '#F8F0E2',
      deepHex: '#5D4424',
      motifLabel: 'Cream Minerals & Champagne Drops',
      radialGlowCss:
        'radial-gradient(ellipse 68% 60% at 50% 48%, rgba(194, 159, 109, 0.24) 0%, rgba(248, 240, 226, 0.5) 44%, rgba(250, 247, 242, 0) 76%)',
    },
    restLayout: {
      leftPercent: 79.2,
      bottomPercent: 22.9,
      heightPercent: 62.5,
      zIndex: 18,
    },
    splashIngredients: [
      {
        id: 'clear-kojic',
        name: 'Kojic Acid',
        concentration: '2%',
        actionTag: 'FADES SPOTS',
        benefit: getActiveDescription(
          clearToneCatalog,
          'kojic-acid',
          'Helps reduce the appearance of dark spots and pigmentation for a brighter-looking complexion.'
        ),
        ingredientSlug: 'kojic-acid',
        artKind: 'kojic-rice',
        accentHex: '#C29F6D',
      },
      {
        id: 'clear-azelaic',
        name: 'Azelaic Acid',
        actionTag: 'CALMS REDNESS',
        benefit: getActiveDescription(
          clearToneCatalog,
          'azelaic-acid',
          'Helps improve uneven skin tone, reduce blemishes, and soothe the skin.'
        ),
        ingredientSlug: 'azelaic-acid',
        artKind: 'azelaic-grain',
        accentHex: '#B89158',
      },
      {
        id: 'clear-licorice',
        name: 'Licorice Extract',
        actionTag: 'EVENS TONE',
        benefit: getActiveDescription(
          clearToneCatalog,
          'licorice-extract',
          'Helps fade the appearance of dark spots and promote an even skin tone.'
        ),
        ingredientSlug: 'licorice-extract',
        artKind: 'licorice-root',
        accentHex: '#9C7341',
      },
      {
        id: 'clear-camellia',
        name: 'Camellia Extract',
        actionTag: 'SOOTHES & PROTECTS',
        benefit: getActiveDescription(
          clearToneCatalog,
          'green-tea-camellia',
          'Provides antioxidant protection and helps soothe and nourish the skin.'
        ),
        ingredientSlug: 'green-tea-camellia',
        artKind: 'photo',
        imageSrc: '/images/ingredients/green-tea.jpg',
        accentHex: '#5B8A68',
      },
    ],
  },
];

export const HERO_CONCERN_CARDS: HeroConcernCardSpec[] = [
  {
    id: 'concern-pigmentation',
    labelLine1: 'PIGMENTATION',
    labelLine2: '& DARK SPOTS',
    imageSrc: '/images/hero/stage/concern-pigmentation.jpg',
    alt: 'Warm golden-hour skin macro illustrating pigmentation and dark spot care',
    targetProductSlug: 'sepiwhite-serum',
    reticuleOffset: { cx: 54, cy: 52, r: 34 },
  },
  {
    id: 'concern-oil-pores',
    labelLine1: 'OIL CONTROL',
    labelLine2: '& PORES',
    imageSrc: '/images/hero/stage/concern-oil-pores.jpg',
    alt: 'Balanced, refined skin macro illustrating pore and sebum care',
    targetProductSlug: 'balancing-serum',
    reticuleOffset: { cx: 48, cy: 54, r: 34 },
  },
  {
    id: 'concern-radiance',
    labelLine1: 'DULLNESS &',
    labelLine2: 'RADIANCE',
    imageSrc: '/images/hero/stage/concern-radiance.jpg',
    alt: 'Dewy luminous skin macro illustrating brightening and antioxidant care',
    targetProductSlug: 'lumivitac-serum',
    reticuleOffset: { cx: 50, cy: 50, r: 34 },
  },
];
