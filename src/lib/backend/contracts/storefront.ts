/**
 * Authoritative Backend DTOs aligned with OPTIV-COM (/api/v1/storefront/*)
 */

export interface PaginationDTO {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: PaginationDTO;
  facets?: CatalogFacetSummaryDTO;
  error?: string;
  message?: string;
  idempotentReplay?: boolean;
}

export interface StorefrontCategoryDTO {
  id: string;
  name: string;
  navLabel: string;
  slug: string;
  parentId?: string | null;
  filterType: string;
  filterValue?: string | null;
  isHighlighted: boolean;
  tagColor?: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface StorefrontInfoDTO {
  orgId: string;
  storeName: string;
  tagline: string;
  logoUrl?: string;
  logoLightUrl?: string;
  faviconUrl?: string;
  phone?: string;
  email?: string;
  theme?: {
    primaryHsl?: string;
    primaryForegroundHsl?: string;
    accentColor?: string;
    borderRadiusRem?: number;
    fontFamily?: string;
    darkMode?: boolean;
    presetTheme?: string;
  };
  topCategories?: StorefrontCategoryDTO[];
  bannerAnnouncement?: string;
  heroHeadline?: string;
  heroDescription?: string;
  allowCod: boolean;
  allowOnlinePayment: boolean;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  freeShippingThresholdPaise: number;
  standardDeliveryFeePaise: number;
  otpVerificationChannel?: 'PHONE' | 'EMAIL';
}

export interface ProductImageDTO {
  id: string;
  url: string;
  altText?: string | null;
  isThumbnail: boolean;
  colorFamily?: string | null;
  sortOrder?: number;
}

export interface OnlineVariantDTO {
  id: string;
  listingId?: string;
  linkedProductId?: string | null;
  title: string;
  sku: string;
  pricePaise: number | string;
  compareAtPaise?: number | string | null;
  attributes: Record<string, string>;
  imageUrl?: string | null;
  isActive: boolean;
}

export interface CatalogRibbonDTO {
  code: string;
  label: string;
  bgColor: string;
  textColor: string;
}

export interface FacetCountDTO {
  name: string;
  count: number;
  hex?: string;
  value?: string | number;
}

export interface CatalogFacetSummaryDTO {
  categories: FacetCountDTO[];
  colors: FacetCountDTO[];
  sizes: FacetCountDTO[];
  fabrics: FacetCountDTO[];
  fits: FacetCountDTO[];
  necklines: FacetCountDTO[];
  sleeveTypes: FacetCountDTO[];
  seasons: FacetCountDTO[];
  priceRange: { minPaise: number; maxPaise: number };
  discounts: Array<{ label: string; value: number; count: number }>;
  customFacets?: Array<{
    key: string;
    label: string;
    options: FacetCountDTO[];
  }>;
}

export interface CatalogProductDTO {
  id: string;
  productId?: string;
  slug: string;
  title: string;
  sku: string;
  brand?: string | null;
  category: string;
  storefrontCategory?: string;
  collections?: string[];
  tags?: string[];
  primaryColor?: string | null;
  colorHex?: string | null;
  customAttributes?: Record<string, string>;
  productType?: 'SIMPLE' | 'PARENT' | 'VARIANT';
  isParent?: boolean;
  hasPriceRange?: boolean;
  pricePaise: number;
  priceRange?: { minPaise: number; maxPaise: number } | null;
  compareAtPricePaise?: number | null;
  discountPercent?: number;
  badge?: string | null;
  ribbon?: CatalogRibbonDTO | null;
  isFeatured: boolean;
  inStock: boolean;
  availableQuantity: number;
  thumbnailUrl?: string | null;
  images: ProductImageDTO[];
  variantAxes?: Array<{ name: string; options: string[] }>;
  variants: Array<
    | OnlineVariantDTO
    | {
        id: string;
        title?: string;
        name?: string;
        sku: string;
        pricePaise: number;
        compareAtPaise?: number | null;
        attributes?: Record<string, string>;
        imageUrl?: string | null;
        isActive?: boolean;
      }
  >;
}

export interface BranchAvailabilityDTO {
  shopId: string;
  shopName: string;
  inStock: boolean;
  quantity: number;
}

export interface ProductDetailVariantDTO {
  id: string;
  productId: string;
  onlineVariantId?: string | null;
  name: string;
  sku: string;
  pricePaise: number;
  compareAtPricePaise?: number | null;
  imageUrl?: string | null;
  variantAttributes: Record<string, string>;
  variantKey?: string | null;
  inStock: boolean;
  availableQuantity: number;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | string;
  branchAvailability: BranchAvailabilityDTO[];
}

export interface ProductDetailDTO {
  id: string;
  productId: string;
  slug: string;
  title: string;
  originalName: string;
  sku: string;
  brand?: string | null;
  category: string;
  productType?: 'SIMPLE' | 'PARENT' | 'VARIANT';
  isParent?: boolean;
  hasPriceRange?: boolean;
  pricePaise: number;
  priceRange?: { minPaise: number; maxPaise: number } | null;
  compareAtPricePaise?: number | null;
  discountPercent?: number;
  badge?: string | null;
  ribbon?: CatalogRibbonDTO | null;
  shortDescription?: string | null;
  descriptionHtml?: string | null;
  highlights?: string[] | null;
  specifications?: Record<string, unknown> | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  isFeatured: boolean;
  inStock: boolean;
  availableQuantity: number;
  branchAvailability: BranchAvailabilityDTO[];
  images: ProductImageDTO[];
  variantAxes?: Array<{ name: string; options: string[] }>;
  variants: ProductDetailVariantDTO[];
  onlineVariants?: OnlineVariantDTO[];
}

export interface ResolveVariantResponseDTO {
  variantId: string;
  productId: string;
  parentProductId?: string | null;
  onlineVariantId?: string | null;
  name: string;
  sku: string;
  pricePaise: number;
  compareAtPricePaise?: number | null;
  imageUrl?: string | null;
  variantAttributes: Record<string, string>;
  variantKey?: string | null;
  inStock: boolean;
  availableQuantity: number;
  status: string;
  branchAvailability: BranchAvailabilityDTO[];
}

export interface CartItemDTO {
  id: string;
  listingId: string;
  variantId?: string | null;
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  unitPricePaise: number;
  totalPaise: number;
  thumbnailUrl?: string | null;
  availableQuantity?: number;
  inStock?: boolean;
  stockStatus?: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | string;
}

export interface CartDTO {
  id: string;
  sessionToken: string;
  itemsCount: number;
  items: CartItemDTO[];
  subtotalPaise: number;
  discountPaise: number;
  shippingFeePaise: number;
  freeShippingThresholdPaise: number;
  amountNeededForFreeShippingPaise: number;
  totalPaise: number;
  coupon?: {
    code: string;
    discountType: 'PERCENTAGE' | 'FLAT' | string;
    discountValue: number;
    discountPaise: number;
  } | null;
}

export interface CheckoutInitiateRequestDTO {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country?: string;
  pincode: string;
  paymentMethod: 'ONLINE' | 'COD';
  customerNotes?: string;
  addressId?: string | null;
  idempotencyKey?: string;
  verificationToken?: string;
  buyNowItem?: {
    listingId: string;
    variantId?: string | null;
    quantity: number;
  } | null;
}

export interface CheckoutInitiateResponseDTO {
  orderId: string;
  orderNumber: string;
  totalPaise: number;
  currency: 'INR' | string;
  paymentMethod: 'ONLINE' | 'COD';
  allocationsCount: number;
  razorpayOrderId?: string;
  razorpayKeyId?: string;
}

export interface CheckoutConfirmRequestDTO {
  orderId: string;
  paymentRef?: string | null;
  razorpayPaymentId?: string | null;
  razorpayOrderId?: string | null;
  razorpaySignature?: string | null;
  isBuyNow?: boolean;
}

export interface CheckoutConfirmResponseDTO {
  orderId: string;
  orderNumber: string;
  status: string;
  packages: Array<{
    id: string;
    orderId: string;
    organizationId: string;
    shopId: string;
    packageNumber: string;
    status: string;
    shop?: { id: string; name: string; code: string };
    items?: Array<{
      id: string;
      quantity: number;
      product: { name: string; sku: string };
    }>;
  }>;
}

export interface OrderTrackingDTO {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  totalPaise: number;
  createdAt: string;
  shippingAddress: {
    name: string;
    phoneMasked: string;
    city: string;
    state: string;
    country?: string;
    pincode: string;
  } | null;
  items: Array<{
    id: string;
    name: string;
    sku: string;
    quantity: number;
    totalPaise: number;
    imageUrl?: string | null;
  }>;
  packages: Array<{
    id: string;
    packageNumber: string;
    status: string;
    shopName: string;
    shopAddress?: string | null;
    stagingBin?: string | null;
    invoiceNumber?: string | null;
    courierPartner?: string | null;
    awbNumber?: string | null;
    itemsCount: number;
    items?: Array<{
      productId: string;
      name: string;
      sku: string;
      quantity: number;
      barcodeScanned: boolean;
    }>;
  }>;
  timeline: Array<{
    id: string;
    title: string;
    message?: string | null;
    fromStatus: string;
    toStatus: string;
    createdAt: string;
  }>;
}

export interface CustomerAddressDTO {
  id: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  type: 'HOME' | 'WORK' | 'OTHER' | string;
  isDefault: boolean;
}

export interface OtpSendResponseDTO {
  success: boolean;
  channel?: 'PHONE' | 'EMAIL';
  message: string;
  provider?: string;
  devOtp?: string;
}

export interface OtpVerifyResponseDTO {
  verified: boolean;
  channel?: 'PHONE' | 'EMAIL';
  verificationToken?: string;
  isNewCustomer?: boolean;
  customer: {
    id: string | null;
    name: string;
    phone: string;
    email: string;
  };
  addresses: CustomerAddressDTO[];
}

export interface OrderTrackOtpResponseDTO {
  channel: 'PHONE' | 'EMAIL';
  customer: OtpVerifyResponseDTO['customer'];
  orders: OrderTrackingDTO[];
}
