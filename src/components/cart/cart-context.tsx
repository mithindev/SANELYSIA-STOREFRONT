'use client';

import * as React from 'react';
import { CartDTO, StorefrontInfoDTO } from '@/lib/backend/contracts/storefront';
import { ProductPresentationModel } from '@/lib/backend/mappers/product';
import { formatPaise } from '@/lib/utils/cn';

export interface CartLineItem {
  id: string;
  listingId: string;
  variantId?: string | null;
  productId: string;
  slug: string;
  title: string;
  variantTitle: string;
  pricePaise: number;
  formattedPrice: string;
  image: string;
  quantity: number;
  availableQuantity?: number;
  inStock?: boolean;
  stockStatus?: string;
}

interface CartContextValue {
  items: CartLineItem[];
  isOpen: boolean;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  subtotalPaise: number;
  formattedSubtotal: string;
  discountPaise: number;
  shippingFeePaise: number;
  freeShippingThresholdPaise: number;
  amountNeededForFreeShippingPaise: number;
  totalPaise: number;
  formattedTotal: string;
  itemCount: number;
  coupon: CartDTO['coupon'];
  allowCod: boolean;
  allowOnlinePayment: boolean;
  otpVerificationChannel: 'PHONE' | 'EMAIL';
  addItem: (
    product: ProductPresentationModel,
    variantTitleOrId?: string,
    quantity?: number
  ) => Promise<boolean>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message?: string }>;
  removeCoupon: () => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  clearError: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const CartContext = React.createContext<CartContextValue | undefined>(undefined);

const DEFAULT_THRESHOLD_PAISE = 250000;
const DEFAULT_SHIPPING_FEE_PAISE = 15000;

function mapCartDtoToLineItems(cart: CartDTO, slugCache: Map<string, string>): CartLineItem[] {
  return (cart.items || []).map((item) => {
    const parts = item.name.split(' · ');
    const title = parts[0] || item.name;
    const variantTitle = parts.length > 1 ? parts.slice(1).join(' · ') : 'Default';
    const slug = slugCache.get(item.listingId) || item.sku.toLowerCase();

    return {
      id: item.id,
      listingId: item.listingId,
      variantId: item.variantId ?? null,
      productId: item.productId,
      slug,
      title,
      variantTitle,
      pricePaise: item.unitPricePaise,
      formattedPrice: formatPaise(item.unitPricePaise),
      image: item.thumbnailUrl || '/images/products/balancing-serum.jpg',
      quantity: item.quantity,
      availableQuantity: item.availableQuantity,
      inStock: item.inStock ?? true,
      stockStatus: item.stockStatus,
    };
  });
}

export function CartProvider({
  children,
  storeInfo,
}: {
  children: React.ReactNode;
  storeInfo?: StorefrontInfoDTO;
}) {
  const [cart, setCart] = React.useState<CartDTO | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isMutating, setIsMutating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const slugCacheRef = React.useRef<Map<string, string>>(new Map());

  const refreshCart = React.useCallback(async () => {
    try {
      const res = await fetch('/api/storefront/cart', { cache: 'no-store' });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.data) {
        setCart(json.data);
      }
    } catch {
      // Non-fatal during initial mount or offline tests
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const clearError = React.useCallback(() => setError(null), []);

  const addItem = React.useCallback(
    async (
      product: ProductPresentationModel,
      variantTitleOrId?: string,
      quantity = 1
    ): Promise<boolean> => {
      setError(null);
      setIsMutating(true);
      slugCacheRef.current.set(product.id, product.slug);

      try {
        const matchedVariant = variantTitleOrId
          ? product.variants.find(
              (v) => v.id === variantTitleOrId || v.title === variantTitleOrId
            )
          : product.variants[0];

        const variantId = matchedVariant?.id ?? undefined;
        const currentLine = (cart?.items || []).find(
          (it) => it.listingId === product.id && (it.variantId || undefined) === variantId
        );
        const targetQuantity = Math.min(20, (currentLine?.quantity || 0) + quantity);

        const res = await fetch('/api/storefront/cart/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            listingId: product.id,
            variantId,
            quantity: targetQuantity,
          }),
        });

        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          setError(json?.message || 'Unable to add item to bag.');
          return false;
        }

        setCart(json.data);
        setIsOpen(true);
        return true;
      } catch {
        setError('Network error while adding item to your bag.');
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [cart]
  );

  const updateQuantity = React.useCallback(
    async (id: string, quantity: number) => {
      const target = (cart?.items || []).find((it) => it.id === id);
      if (!target) return;

      setError(null);
      setIsMutating(true);
      try {
        const res = await fetch('/api/storefront/cart/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            listingId: target.listingId,
            variantId: target.variantId ?? undefined,
            quantity: Math.max(0, Math.min(20, quantity)),
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          setError(json?.message || 'Could not update bag quantity.');
          return;
        }
        setCart(json.data);
      } catch {
        setError('Network error while updating your bag.');
      } finally {
        setIsMutating(false);
      }
    },
    [cart]
  );

  const removeItem = React.useCallback(
    async (id: string) => {
      await updateQuantity(id, 0);
    },
    [updateQuantity]
  );

  const applyCoupon = React.useCallback(
    async (code: string): Promise<{ ok: boolean; message?: string }> => {
      setError(null);
      setIsMutating(true);
      try {
        const res = await fetch('/api/storefront/cart/coupon', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code.trim().toUpperCase() }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          const msg = json?.message || 'Invalid or ineligible coupon code.';
          setError(msg);
          return { ok: false, message: msg };
        }
        setCart(json.data);
        return { ok: true };
      } catch {
        const msg = 'Unable to apply coupon right now.';
        setError(msg);
        return { ok: false, message: msg };
      } finally {
        setIsMutating(false);
      }
    },
    []
  );

  const removeCoupon = React.useCallback(async () => {
    setError(null);
    setIsMutating(true);
    try {
      const res = await fetch('/api/storefront/cart/coupon', { method: 'DELETE' });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        setCart(json.data);
      }
    } finally {
      setIsMutating(false);
    }
  }, []);

  const clearCart = React.useCallback(async () => {
    const currentItems = cart?.items || [];
    if (!currentItems.length) return;
    setIsMutating(true);
    try {
      for (const item of currentItems) {
        const res = await fetch('/api/storefront/cart/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            listingId: item.listingId,
            variantId: item.variantId ?? undefined,
            quantity: 0,
          }),
        });
        const json = await res.json().catch(() => null);
        if (res.ok && json?.success) {
          setCart(json.data);
        }
      }
    } finally {
      setIsMutating(false);
    }
  }, [cart]);

  const openCart = React.useCallback(() => setIsOpen(true), []);
  const closeCart = React.useCallback(() => setIsOpen(false), []);
  const toggleCart = React.useCallback(() => setIsOpen((prev) => !prev), []);

  const items = React.useMemo(
    () => (cart ? mapCartDtoToLineItems(cart, slugCacheRef.current) : []),
    [cart]
  );

  const freeShippingThresholdPaise =
    cart?.freeShippingThresholdPaise ??
    storeInfo?.freeShippingThresholdPaise ??
    DEFAULT_THRESHOLD_PAISE;
  const subtotalPaise = cart?.subtotalPaise ?? 0;
  const discountPaise = cart?.discountPaise ?? 0;
  const shippingFeePaise =
    cart?.shippingFeePaise ??
    (items.length > 0 && subtotalPaise < freeShippingThresholdPaise
      ? storeInfo?.standardDeliveryFeePaise ?? DEFAULT_SHIPPING_FEE_PAISE
      : 0);
  const amountNeededForFreeShippingPaise =
    cart?.amountNeededForFreeShippingPaise ??
    Math.max(0, freeShippingThresholdPaise - subtotalPaise);
  const totalPaise = cart?.totalPaise ?? Math.max(0, subtotalPaise - discountPaise + shippingFeePaise);
  const itemCount = cart?.itemsCount ?? 0;

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        isLoading,
        isMutating,
        error,
        subtotalPaise,
        formattedSubtotal: formatPaise(subtotalPaise),
        discountPaise,
        shippingFeePaise,
        freeShippingThresholdPaise,
        amountNeededForFreeShippingPaise,
        totalPaise,
        formattedTotal: formatPaise(totalPaise),
        itemCount,
        coupon: cart?.coupon ?? null,
        allowCod: storeInfo?.allowCod ?? true,
        allowOnlinePayment: storeInfo?.allowOnlinePayment ?? true,
        otpVerificationChannel: storeInfo?.otpVerificationChannel ?? 'PHONE',
        addItem,
        removeItem,
        updateQuantity,
        applyCoupon,
        removeCoupon,
        clearCart,
        refreshCart,
        clearError,
        openCart,
        closeCart,
        toggleCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

const defaultCartValue: CartContextValue = {
  items: [],
  isOpen: false,
  isLoading: false,
  isMutating: false,
  error: null,
  subtotalPaise: 0,
  formattedSubtotal: '₹0',
  discountPaise: 0,
  shippingFeePaise: 0,
  freeShippingThresholdPaise: DEFAULT_THRESHOLD_PAISE,
  amountNeededForFreeShippingPaise: DEFAULT_THRESHOLD_PAISE,
  totalPaise: 0,
  formattedTotal: '₹0',
  itemCount: 0,
  coupon: null,
  allowCod: true,
  allowOnlinePayment: true,
  otpVerificationChannel: 'PHONE',
  addItem: async () => false,
  removeItem: async () => {},
  updateQuantity: async () => {},
  applyCoupon: async () => ({ ok: false }),
  removeCoupon: async () => {},
  clearCart: async () => {},
  refreshCart: async () => {},
  clearError: () => {},
  openCart: () => {},
  closeCart: () => {},
  toggleCart: () => {},
};

export function useCart() {
  const context = React.useContext(CartContext);
  return context || defaultCartValue;
}
