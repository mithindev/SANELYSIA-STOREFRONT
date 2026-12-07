import 'server-only';
import { env } from '@/lib/env';
import {
  ApiResponse,
  StorefrontInfoDTO,
  CatalogProductDTO,
  ProductDetailDTO,
  ResolveVariantResponseDTO,
  CartDTO,
  CheckoutInitiateRequestDTO,
  CheckoutInitiateResponseDTO,
  CheckoutConfirmRequestDTO,
  CheckoutConfirmResponseDTO,
  OrderTrackOtpResponseDTO,
  OrderTrackingDTO,
  OtpSendResponseDTO,
  OtpVerifyResponseDTO,
  CustomerAddressDTO,
} from './contracts/storefront';
import { StorefrontApiError } from './errors';

interface ClientOptions {
  timeoutMs?: number;
  sessionToken?: string;
  forwardedFor?: string;
  cache?: RequestCache;
  revalidate?: number | false;
  tags?: string[];
  idempotencyKey?: string;
}

export class StorefrontBackendClient {
  private readonly baseUrl: string;
  private readonly publishableKey: string;

  constructor(baseUrl?: string, publishableKey?: string) {
    this.baseUrl = (baseUrl || env.NEXT_PUBLIC_STOREFRONT_API_URL).replace(/\/$/, '');
    this.publishableKey = publishableKey || env.NEXT_PUBLIC_STOREFRONT_KEY;
  }

  private async request<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'DELETE' = 'GET',
    body?: unknown,
    options: ClientOptions = {}
  ): Promise<ApiResponse<T>> {
    const {
      timeoutMs = 10000,
      sessionToken,
      forwardedFor,
      cache = 'default',
      revalidate,
      tags,
      idempotencyKey,
    } = options;
    const url = `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-publishable-key': this.publishableKey,
    };

    if (sessionToken) {
      headers['x-session-token'] = sessionToken;
    }

    if (forwardedFor) {
      headers['x-forwarded-for'] = forwardedFor;
    }

    if (idempotencyKey) {
      headers['x-idempotency-key'] = idempotencyKey;
    }

    const controller = new AbortController();
    const timeoutTimer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const fetchOptions: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } = {
        method,
        headers,
        signal: controller.signal,
        cache: revalidate !== undefined ? undefined : cache,
      };

      if (revalidate !== undefined || tags) {
        fetchOptions.next = {
          revalidate,
          tags,
        };
      }

      if (body !== undefined && method !== 'GET') {
        fetchOptions.body = JSON.stringify(body);
      }

      const response = await fetch(url, fetchOptions);
      clearTimeout(timeoutTimer);

      const json = await response.json().catch(() => null);

      if (!response.ok || !json?.success) {
        throw StorefrontApiError.fromResponse(response.status, json);
      }

      return json as ApiResponse<T>;
    } catch (err: unknown) {
      clearTimeout(timeoutTimer);

      if (err instanceof StorefrontApiError) {
        throw err;
      }

      if (err instanceof Error && err.name === 'AbortError') {
        throw StorefrontApiError.timeout();
      }

      throw StorefrontApiError.networkError(err);
    }
  }

  /**
   * Fetches storefront branding, metadata, topCategories, and shipping config.
   */
  async getStoreInfo(options: ClientOptions = {}): Promise<StorefrontInfoDTO> {
    const res = await this.request<StorefrontInfoDTO>(
      '/api/v1/storefront/info',
      'GET',
      undefined,
      { revalidate: 300, tags: ['storefront-info'], ...options }
    );
    return res.data;
  }

  /**
   * Fetches public catalog products with live stock and dynamic facets.
   */
  async getCatalog(
    params: {
      query?: string;
      category?: string;
      badge?: string;
      concern?: string;
      sort?: string;
      page?: number;
      limit?: number;
    } = {},
    options: ClientOptions = {}
  ): Promise<ApiResponse<CatalogProductDTO[]>> {
    const searchParams = new URLSearchParams();
    if (params.query) searchParams.set('query', params.query);
    if (params.category && params.category !== 'all') searchParams.set('category', params.category);
    if (params.badge) searchParams.set('badge', params.badge);
    if (params.concern && params.concern !== 'all') searchParams.set('concern', params.concern);
    if (params.sort) searchParams.set('sort', params.sort);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.limit) searchParams.set('limit', String(params.limit));

    const qs = searchParams.toString();
    const endpoint = `/api/v1/storefront/catalog${qs ? `?${qs}` : ''}`;

    return this.request<CatalogProductDTO[]>(endpoint, 'GET', undefined, {
      cache: 'no-store',
      tags: ['storefront-catalog'],
      ...options,
    });
  }

  /**
   * Fetches detailed PDP information by slug.
   */
  async getProductBySlug(slug: string, options: ClientOptions = {}): Promise<ProductDetailDTO> {
    const res = await this.request<ProductDetailDTO>(
      `/api/v1/storefront/products/${encodeURIComponent(slug)}`,
      'GET',
      undefined,
      { cache: 'no-store', tags: ['storefront-catalog', `product:${slug}`], ...options }
    );
    return res.data;
  }

  /**
   * Resolves a variant by attribute map.
   */
  async resolveVariant(
    slug: string,
    attributes: Record<string, string>,
    options: ClientOptions = {}
  ): Promise<ResolveVariantResponseDTO> {
    const qs = new URLSearchParams({ attributes: JSON.stringify(attributes) }).toString();
    const res = await this.request<ResolveVariantResponseDTO>(
      `/api/v1/storefront/products/${encodeURIComponent(slug)}/resolve-variant?${qs}`,
      'GET',
      undefined,
      { cache: 'no-store', ...options }
    );
    return res.data;
  }

  /**
   * Fetches current session cart.
   */
  async getCart(sessionToken: string, options: ClientOptions = {}): Promise<CartDTO> {
    const res = await this.request<CartDTO>(
      '/api/v1/storefront/cart',
      'GET',
      undefined,
      { cache: 'no-store', sessionToken, ...options }
    );
    return res.data;
  }

  /**
   * Adds, sets quantity, or removes (quantity <= 0) an item in the session cart.
   */
  async updateCartItem(
    sessionToken: string,
    payload: { listingId: string; quantity: number; variantId?: string | null },
    options: ClientOptions = {}
  ): Promise<CartDTO> {
    const res = await this.request<CartDTO>(
      '/api/v1/storefront/cart/items',
      'POST',
      payload,
      { cache: 'no-store', sessionToken, ...options }
    );
    return res.data;
  }

  /**
   * Applies a promotional coupon code to the session cart.
   */
  async applyCoupon(
    sessionToken: string,
    code: string,
    options: ClientOptions = {}
  ): Promise<CartDTO> {
    const res = await this.request<CartDTO>(
      '/api/v1/storefront/cart/coupon',
      'POST',
      { code },
      { cache: 'no-store', sessionToken, ...options }
    );
    return res.data;
  }

  /**
   * Removes an applied coupon code from the session cart.
   */
  async removeCoupon(sessionToken: string, options: ClientOptions = {}): Promise<CartDTO> {
    const res = await this.request<CartDTO>(
      '/api/v1/storefront/cart/coupon',
      'DELETE',
      undefined,
      { cache: 'no-store', sessionToken, ...options }
    );
    return res.data;
  }

  /**
   * Initiates checkout, creates a PENDING_PAYMENT order + 10-min StockHold, and optional Razorpay order.
   */
  async initiateCheckout(
    sessionToken: string,
    payload: CheckoutInitiateRequestDTO,
    options: ClientOptions = {}
  ): Promise<CheckoutInitiateResponseDTO> {
    const res = await this.request<CheckoutInitiateResponseDTO>(
      '/api/v1/storefront/checkout/initiate',
      'POST',
      payload,
      {
        cache: 'no-store',
        sessionToken,
        idempotencyKey: payload.idempotencyKey,
        timeoutMs: 15000,
        ...options,
      }
    );
    return res.data;
  }

  /**
   * Confirms checkout payment (Razorpay signature or COD) and commits fulfillment packages.
   */
  async confirmCheckout(
    sessionToken: string,
    payload: CheckoutConfirmRequestDTO,
    options: ClientOptions = {}
  ): Promise<CheckoutConfirmResponseDTO> {
    const res = await this.request<CheckoutConfirmResponseDTO>(
      '/api/v1/storefront/checkout/confirm',
      'POST',
      payload,
      { cache: 'no-store', sessionToken, timeoutMs: 15000, ...options }
    );
    return res.data;
  }

  /**
   * Public order tracking by orderNumber.
   */
  async trackOrder(orderNumber: string, options: ClientOptions = {}): Promise<OrderTrackingDTO> {
    const res = await this.request<OrderTrackingDTO>(
      `/api/v1/storefront/orders/track?orderNumber=${encodeURIComponent(orderNumber.trim())}`,
      'GET',
      undefined,
      { cache: 'no-store', ...options }
    );
    return res.data;
  }

  /**
   * Sends a 6-digit OTP for shopper verification (phone or email per tenant config).
   */
  async sendOtp(
    payload: {
      channel?: 'PHONE' | 'EMAIL';
      phone?: string;
      email?: string;
      purpose?: 'CHECKOUT' | 'ACCOUNT' | 'ORDER_TRACKING';
    },
    options: ClientOptions = {}
  ): Promise<OtpSendResponseDTO> {
    const res = await this.request<never>(
      '/api/v1/storefront/auth/otp/send',
      'POST',
      payload,
      { cache: 'no-store', timeoutMs: 20000, ...options }
    );
    return res as unknown as OtpSendResponseDTO;
  }

  /**
   * Verifies a 6-digit OTP, links cart, and returns customer profile + saved addresses.
   */
  async verifyOtp(
    sessionToken: string,
    payload: { channel?: 'PHONE' | 'EMAIL'; phone?: string; email?: string; otp: string },
    options: ClientOptions = {}
  ): Promise<OtpVerifyResponseDTO> {
    const res = await this.request<OtpVerifyResponseDTO>(
      '/api/v1/storefront/auth/otp/verify',
      'POST',
      payload,
      { cache: 'no-store', sessionToken, ...options }
    );
    return res.data;
  }

  /**
   * Verifies OTP and returns the customer's orders for order tracking.
   */
  async trackOrdersWithOtp(
    payload: { channel?: 'PHONE' | 'EMAIL'; phone?: string; email?: string; otp: string },
    options: ClientOptions = {}
  ): Promise<OrderTrackOtpResponseDTO> {
    const res = await this.request<OrderTrackOtpResponseDTO>(
      '/api/v1/storefront/orders/track/otp',
      'POST',
      payload,
      { cache: 'no-store', ...options }
    );
    return res.data;
  }

  /**
   * Saves a delivery address for a verified customer.
   */
  async saveCustomerAddress(
    payload: {
      phone: string;
      name: string;
      addressLine1: string;
      addressLine2?: string | null;
      city: string;
      state: string;
      pincode: string;
      type?: 'HOME' | 'WORK' | 'OTHER';
      isDefault?: boolean;
    },
    options: ClientOptions = {}
  ): Promise<CustomerAddressDTO> {
    const res = await this.request<CustomerAddressDTO>(
      '/api/v1/storefront/customer/addresses',
      'POST',
      payload,
      { cache: 'no-store', ...options }
    );
    return res.data;
  }
}

export const backendClient = new StorefrontBackendClient();
