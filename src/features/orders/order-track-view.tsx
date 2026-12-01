'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Package, Truck, MapPin, CheckCircle2, Clock, AlertCircle, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/cart/cart-context';
import { formatPaise } from '@/lib/utils/cn';
import { OrderTrackingDTO } from '@/lib/backend/contracts/storefront';
import { resolveStorefrontAssetUrl } from '@/lib/backend/mappers/product';

export function OrderTrackView({ initialOrderNumber = '' }: { initialOrderNumber?: string }) {
  const { otpVerificationChannel } = useCart();
  const isEmailOtp = otpVerificationChannel === 'EMAIL';

  const [mode, setMode] = React.useState<'orderNumber' | 'otp'>('orderNumber');
  const [orderNumber, setOrderNumber] = React.useState(initialOrderNumber);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [order, setOrder] = React.useState<OrderTrackingDTO | null>(null);

  // OTP lookup state
  const [identifier, setIdentifier] = React.useState('');
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState('');
  const [otpMessage, setOtpMessage] = React.useState<string | null>(null);
  const [customerOrders, setCustomerOrders] = React.useState<OrderTrackingDTO[]>([]);

  const fetchOrder = React.useCallback(async (num: string) => {
    const trimmed = num.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/storefront/orders/track?orderNumber=${encodeURIComponent(trimmed)}`,
        { cache: 'no-store' }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        setOrder(null);
        throw new Error(json.message || 'Order not found.');
      }
      setOrder(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (initialOrderNumber.trim()) {
      void fetchOrder(initialOrderNumber);
    }
  }, [initialOrderNumber, fetchOrder]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchOrder(orderNumber);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setOtpMessage(null);
    try {
      const res = await fetch('/api/storefront/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEmailOtp
            ? { channel: 'EMAIL', email: trimmed, purpose: 'ORDER_TRACKING' }
            : { channel: 'PHONE', phone: trimmed, purpose: 'ORDER_TRACKING' }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Could not send verification code.');
      }
      setOtpSent(true);
      setOtpMessage(
        json.devOtp
          ? `OTP sent! (Dev code: ${json.devOtp})`
          : isEmailOtp
            ? 'A 6-digit verification code has been sent to your email.'
            : 'A 6-digit verification code has been sent to your mobile.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (!trimmed || otpCode.trim().length !== 6) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/storefront/orders/track/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEmailOtp
            ? { channel: 'EMAIL', email: trimmed, otp: otpCode.trim() }
            : { channel: 'PHONE', phone: trimmed, otp: otpCode.trim() }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'OTP verification failed.');
      }
      const orders: OrderTrackingDTO[] = json.data?.orders || [];
      setCustomerOrders(orders);
      setOrder(orders[0] || null);
      if (orders.length === 0) {
        setOtpMessage(
          `Verified! No orders found for ${isEmailOtp ? 'this email address' : 'this mobile number'}.`
        );
      } else {
        setOtpMessage(`Verified! Found ${orders.length} order${orders.length > 1 ? 's' : ''}.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 py-14 lg:py-20 min-h-[65vh]">
      <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
        ORDER CONCIERGE
      </p>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#3D271D]">
        Track your ritual.
      </h1>
      <p className="mt-3 text-sm text-[#685346] max-w-lg leading-relaxed">
        Enter your SAN ELYSIA order number (for example, <code className="font-mono">ORD-20261130-XXXXXX</code>)
        or verify with {isEmailOtp ? 'your email OTP' : 'your mobile OTP'} to view your orders.
      </p>

      <div className="mt-7 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('orderNumber');
            setError(null);
          }}
          className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] rounded-xs border transition-colors cursor-pointer ${
            mode === 'orderNumber'
              ? 'bg-[#3D271D] text-[#FAF7F2] border-[#3D271D]'
              : 'bg-[#FFFDF9] text-[#3D271D] border-[#3D271D]/20 hover:border-[#3D271D]'
          }`}
        >
          Track by Order Number
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('otp');
            setError(null);
          }}
          className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] rounded-xs border transition-colors cursor-pointer ${
            mode === 'otp'
              ? 'bg-[#3D271D] text-[#FAF7F2] border-[#3D271D]'
              : 'bg-[#FFFDF9] text-[#3D271D] border-[#3D271D]/20 hover:border-[#3D271D]'
          }`}
        >
          {isEmailOtp ? 'Find Orders via Email OTP' : 'Find Orders via Mobile OTP'}
        </button>
      </div>

      {mode === 'orderNumber' ? (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-wrap gap-3 max-w-xl">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E7B6F]" />
            <input
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Enter order number (e.g. ORD-...)"
              className="w-full border border-[#3D271D]/25 bg-[#FFFDF9] pl-10 pr-4 py-3 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
            />
          </div>
          <Button type="submit" variant="primary" size="md" disabled={loading}>
            {loading ? 'Searching…' : 'Track Order'}
          </Button>
        </form>
      ) : (
        <div className="mt-6 max-w-xl space-y-4">
          <form onSubmit={handleSendOtp} className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[240px]">
              {isEmailOtp ? (
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E7B6F]" />
              ) : (
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E7B6F]" />
              )}
              <input
                required
                type={isEmailOtp ? 'email' : 'tel'}
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setOtpSent(false);
                }}
                placeholder={isEmailOtp ? 'Enter your email address' : 'Enter your 10-digit mobile number'}
                className="w-full border border-[#3D271D]/25 bg-[#FFFDF9] pl-10 pr-4 py-3 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
              />
            </div>
            <Button type="submit" variant="secondary" size="md" disabled={loading}>
              {otpSent ? 'Resend OTP' : 'Send OTP'}
            </Button>
          </form>

          {otpSent && (
            <form onSubmit={handleVerifyOtpLookup} className="flex flex-wrap gap-3">
              <input
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                className="w-48 border border-[#3D271D]/25 bg-[#FFFDF9] px-4 py-3 text-sm tracking-widest text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
              />
              <Button type="submit" variant="primary" size="md" disabled={loading || otpCode.length !== 6}>
                {loading ? 'Verifying…' : 'Verify & View Orders'}
              </Button>
            </form>
          )}

          {otpMessage && <p className="text-xs text-[#2F5239]">{otpMessage}</p>}

          {customerOrders.length > 1 && (
            <div className="pt-2 space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#685346]">
                Select an order to inspect
              </p>
              <div className="flex flex-wrap gap-2">
                {customerOrders.map((co) => (
                  <button
                    key={co.id}
                    type="button"
                    onClick={() => setOrder(co)}
                    className={`px-3 py-1.5 text-xs font-mono border rounded-xs cursor-pointer transition-colors ${
                      order?.id === co.id
                        ? 'bg-[#3D271D] text-[#FAF7F2] border-[#3D271D]'
                        : 'bg-[#FFFDF9] text-[#3D271D] border-[#E7DDD2] hover:border-[#3D271D]'
                    }`}
                  >
                    {co.orderNumber} · {co.status}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-6 max-w-xl flex items-center gap-2 rounded-xs border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {order && (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          {/* Left: Timeline & Items */}
          <div className="space-y-8">
            <section className="border border-[#E7DDD2] bg-[#FFFDF9] p-6 sm:p-8 rounded-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7DDD2] pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8E7B6F]">
                    ORDER NUMBER
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#3D271D] mt-1">
                    {order.orderNumber}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#F3ECE2] border border-[#DDD0C0] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#3D271D]">
                    {order.status}
                  </span>
                  <span className="rounded-full bg-[#EEF5F0] border border-[#C7DEC9] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#2F5239]">
                    {order.paymentMethod} · {order.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Timeline */}
              <div className="mt-6 space-y-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#685346]">
                  Fulfillment Timeline
                </p>
                <ol className="space-y-4 border-l border-[#E7DDD2] pl-5">
                  {order.timeline.map((event) => (
                    <li key={event.id} className="relative">
                      <span className="absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full bg-[#5A3825] border-2 border-[#FAF7F2]" />
                      <p className="text-sm font-medium text-[#3D271D]">{event.title}</p>
                      {event.message && (
                        <p className="text-xs text-[#685346] mt-0.5">{event.message}</p>
                      )}
                      <p className="text-[10px] text-[#8E7B6F] mt-1 flex items-center gap-1">
                        <Clock size={11} />
                        {new Date(event.createdAt).toLocaleString('en-IN')}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Items */}
            <section className="border border-[#E7DDD2] bg-[#FFFDF9] p-6 sm:p-8 rounded-xs">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#685346] mb-4">
                Items in this Order
              </p>
              <div className="divide-y divide-[#E7DDD2]">
                {order.items.map((item) => (
                  <div key={item.id} className="py-4 flex items-center gap-4 first:pt-0 last:pb-0">
                    <div className="relative w-16 h-20 rounded-xs overflow-hidden bg-[#F3ECE2] border border-[#E7DDD2] shrink-0">
                      <Image
                        src={resolveStorefrontAssetUrl(item.imageUrl)}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-lg text-[#3D271D]">{item.name}</p>
                      <p className="text-[11px] text-[#8E7B6F] font-mono">
                        SKU: {item.sku} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-[#3D271D]">
                      {formatPaise(item.totalPaise)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Packages & Shipping Destination */}
          <div className="space-y-6">
            <aside className="border border-[#3D271D]/20 bg-[#F3ECE2]/80 p-6 sm:p-7 rounded-xs space-y-5">
              <h3 className="font-serif text-2xl text-[#3D271D]">Order Total</h3>
              <p className="font-serif text-3xl text-[#3D271D]">{formatPaise(order.totalPaise)}</p>
              {order.shippingAddress && (
                <div className="border-t border-[#3D271D]/15 pt-4 text-xs text-[#685346] space-y-1">
                  <p className="font-semibold text-[#3D271D] flex items-center gap-1.5">
                    <MapPin size={13} /> Delivery Destination
                  </p>
                  <p>{order.shippingAddress.name}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                    {order.shippingAddress.pincode}
                  </p>
                  <p className="text-[11px] text-[#8E7B6F]">
                    Contact: {order.shippingAddress.phoneMasked}
                  </p>
                </div>
              )}
            </aside>

            {order.packages.length > 0 && (
              <aside className="border border-[#E7DDD2] bg-[#FFFDF9] p-6 sm:p-7 rounded-xs space-y-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#685346] flex items-center gap-1.5">
                  <Package size={13} /> Fulfillment Packages ({order.packages.length})
                </p>
                <div className="space-y-3">
                  {order.packages.map((pkg) => (
                    <div key={pkg.id} className="p-3.5 rounded-xs bg-[#FAF7F2] border border-[#E7DDD2] text-xs space-y-1">
                      <div className="flex items-center justify-between font-semibold text-[#3D271D]">
                        <span>{pkg.packageNumber}</span>
                        <span className="text-[10px] uppercase tracking-wider">{pkg.status}</span>
                      </div>
                      <p className="text-[#685346]">Dispatched from: {pkg.shopName}</p>
                      {pkg.courierPartner && (
                        <p className="text-[#3D271D] flex items-center gap-1.5">
                          <Truck size={12} /> {pkg.courierPartner}
                          {pkg.awbNumber ? ` · AWB ${pkg.awbNumber}` : ''}
                        </p>
                      )}
                      {pkg.invoiceNumber && (
                        <p className="text-[11px] text-[#8E7B6F] flex items-center gap-1">
                          <CheckCircle2 size={11} /> Invoice: {pkg.invoiceNumber}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </aside>
            )}

            <div className="text-center">
              <Link href="/shop" className="text-xs uppercase tracking-wider underline text-[#3D271D]">
                Return to collection
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
