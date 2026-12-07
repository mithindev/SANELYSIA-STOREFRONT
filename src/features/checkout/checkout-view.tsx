'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Check,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '@/components/cart/cart-context';
import { Button } from '@/components/ui/button';
import { formatPaise } from '@/lib/utils/cn';
import {
  CheckoutConfirmResponseDTO,
  CheckoutInitiateResponseDTO,
  CustomerAddressDTO,
} from '@/lib/backend/contracts/storefront';

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as unknown as { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutView() {
  const {
    items,
    isLoading,
    subtotalPaise,
    formattedSubtotal,
    discountPaise,
    shippingFeePaise,
    totalPaise,
    formattedTotal,
    coupon,
    allowCod,
    allowOnlinePayment,
    otpVerificationChannel,
    refreshCart,
  } = useCart();

  const [customerName, setCustomerName] = React.useState('');
  const [customerPhone, setCustomerPhone] = React.useState('');
  const [customerEmail, setCustomerEmail] = React.useState('');
  const [addressLine1, setAddressLine1] = React.useState('');
  const [addressLine2, setAddressLine2] = React.useState('');
  const [city, setCity] = React.useState('');
  const [state, setState] = React.useState('Karnataka');
  const [pincode, setPincode] = React.useState('');
  const [customerNotes, setCustomerNotes] = React.useState('');
  const [paymentMethod, setPaymentMethod] = React.useState<'ONLINE' | 'COD'>(
    allowOnlinePayment ? 'ONLINE' : 'COD'
  );

  // OTP & saved addresses state
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState('');
  const [otpMessage, setOtpMessage] = React.useState<string | null>(null);
  const [otpError, setOtpError] = React.useState<string | null>(null);
  const [otpBusy, setOtpBusy] = React.useState(false);
  const [resendCooldown, setResendCooldown] = React.useState(0);
  const [contactVerified, setContactVerified] = React.useState(false);
  const [verificationToken, setVerificationToken] = React.useState<string | null>(null);
  const [savedAddresses, setSavedAddresses] = React.useState<CustomerAddressDTO[]>([]);
  const [selectedAddressId, setSelectedAddressId] = React.useState<string | null>(null);

  // Checkout execution state
  const [submitting, setSubmitting] = React.useState(false);
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = React.useState<{
    orderNumber: string;
    totalPaise: number;
    paymentMethod: string;
    packagesCount: number;
  } | null>(null);
  const idempotencyKeyRef = React.useRef<string>(
    `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );

  React.useEffect(() => {
    if (!allowOnlinePayment && allowCod) {
      setPaymentMethod('COD');
    }
  }, [allowOnlinePayment, allowCod]);

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const isEmailOtp = otpVerificationChannel === 'EMAIL';

  const resetOtpState = (clearCustomerData = false) => {
    setContactVerified(false);
    setVerificationToken(null);
    setOtpSent(false);
    setOtpCode('');
    setOtpMessage(null);
    setOtpError(null);
    setResendCooldown(0);
    setSavedAddresses([]);
    setSelectedAddressId(null);
    if (clearCustomerData) {
      setCustomerName('');
      setCustomerPhone('');
      setAddressLine1('');
      setAddressLine2('');
      setCity('');
      setState('Karnataka');
      setPincode('');
    }
  };

  const handleSendOtp = async () => {
    setOtpError(null);
    setOtpMessage(null);
    if (isEmailOtp) {
      const cleanEmail = customerEmail.trim();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setOtpError('Enter a valid email address first.');
        return;
      }
    } else if (customerPhone.trim().length < 8) {
      setOtpError('Enter a valid 10-digit mobile number first.');
      return;
    }
    setOtpBusy(true);
    try {
      const res = await fetch('/api/storefront/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEmailOtp
            ? { channel: 'EMAIL', email: customerEmail.trim(), purpose: 'CHECKOUT' }
            : { channel: 'PHONE', phone: customerPhone.trim(), purpose: 'CHECKOUT' }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Could not send OTP.');
      }
      setOtpSent(true);
      setResendCooldown(60);
      setOtpMessage(
        json.devOtp
          ? `OTP sent! (Dev code: ${json.devOtp})`
          : isEmailOtp
            ? 'A 6-digit verification code has been sent to your email.'
            : 'A 6-digit verification code has been sent to your mobile.'
      );
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError(null);
    setOtpBusy(true);
    try {
      const res = await fetch('/api/storefront/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEmailOtp
            ? { channel: 'EMAIL', email: customerEmail.trim(), otp: otpCode.trim() }
            : { channel: 'PHONE', phone: customerPhone.trim(), otp: otpCode.trim() }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'OTP verification failed.');
      }
      setContactVerified(true);
      setVerificationToken(json.data?.verificationToken || null);
      setResendCooldown(0);
      const addresses = Array.isArray(json.data?.addresses)
        ? (json.data.addresses as CustomerAddressDTO[])
        : [];
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0] || null;
      const hasCustomerProfile = Boolean(
        json.data?.customer?.name || json.data?.customer?.phone || addresses.length > 0
      );
      if (json.data?.customer) {
        if (isEmailOtp) {
          if (json.data.customer.name) setCustomerName(json.data.customer.name);
          const resolvedPhone = json.data.customer.phone || defaultAddr?.phone || '';
          if (resolvedPhone) setCustomerPhone(resolvedPhone);
          if (json.data.customer.email) setCustomerEmail(json.data.customer.email);
        } else {
          if (!customerName && json.data.customer.name) setCustomerName(json.data.customer.name);
          const resolvedPhone = json.data.customer.phone || defaultAddr?.phone || '';
          if (!customerPhone && resolvedPhone) setCustomerPhone(resolvedPhone);
          if (!customerEmail && json.data.customer.email) setCustomerEmail(json.data.customer.email);
        }
      }
      if (addresses.length > 0 && defaultAddr) {
        setSavedAddresses(addresses);
        applySavedAddress(defaultAddr);
      }
      setOtpMessage(
        isEmailOtp
          ? hasCustomerProfile
            ? 'Email verified — your saved details have been loaded.'
            : 'Email verified. Please complete your contact and delivery details below.'
          : hasCustomerProfile
            ? 'Mobile number verified — your saved details have been loaded.'
            : 'Mobile number verified.'
      );
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'Invalid OTP.');
    } finally {
      setOtpBusy(false);
    }
  };

  const applySavedAddress = (addr: CustomerAddressDTO) => {
    setSelectedAddressId(addr.id);
    if (addr.name) setCustomerName(addr.name);
    setAddressLine1(addr.addressLine1);
    setAddressLine2(addr.addressLine2 || '');
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
  };

  const finalizeConfirmation = async (
    initiated: CheckoutInitiateResponseDTO,
    confirmPayload: Record<string, unknown>
  ) => {
    const confirmRes = await fetch('/api/storefront/checkout/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(confirmPayload),
    });
    const confirmJson = await confirmRes.json();
    if (!confirmRes.ok || !confirmJson.success) {
      throw new Error(confirmJson.message || 'Order confirmation failed.');
    }
    const data = confirmJson.data as CheckoutConfirmResponseDTO;
    setConfirmedOrder({
      orderNumber: data.orderNumber || initiated.orderNumber,
      totalPaise: initiated.totalPaise,
      paymentMethod: initiated.paymentMethod,
      packagesCount: data.packages?.length || initiated.allocationsCount || 1,
    });
    await refreshCart();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (isEmailOtp && (!contactVerified || !verificationToken)) {
      const msg = 'Please verify your email address with the 6-digit verification code before placing your order.';
      setOtpError(msg);
      setCheckoutError(msg);
      return;
    }

    setSubmitting(true);

    try {
      const initRes = await fetch('/api/storefront/checkout/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: customerEmail || undefined,
          addressLine1,
          addressLine2: addressLine2 || undefined,
          city,
          state,
          country: 'India',
          pincode,
          paymentMethod,
          customerNotes: customerNotes || undefined,
          addressId: selectedAddressId,
          idempotencyKey: idempotencyKeyRef.current,
          verificationToken: verificationToken || undefined,
        }),
      });

      const initJson = await initRes.json();
      if (!initRes.ok || !initJson.success) {
        throw new Error(initJson.message || 'Unable to initiate checkout.');
      }

      const order = initJson.data as CheckoutInitiateResponseDTO;

      if (paymentMethod === 'COD') {
        await finalizeConfirmation(order, { orderId: order.orderId });
        return;
      }

      // ONLINE payment via Razorpay Standard Checkout
      if (order.razorpayOrderId && order.razorpayKeyId && !order.razorpayOrderId.startsWith('order_test_')) {
        const loaded = await loadRazorpayScript();
        const RazorpayCtor = (window as unknown as { Razorpay?: new (opts: unknown) => { open: () => void; on: (ev: string, cb: (r: any) => void) => void } }).Razorpay;
        if (!loaded || !RazorpayCtor) {
          throw new Error('Could not load Razorpay checkout. Please check your connection and retry.');
        }

        const rzp = new RazorpayCtor({
          key: order.razorpayKeyId,
          amount: order.totalPaise,
          currency: order.currency || 'INR',
          name: 'SAN ELYSIA',
          image: `${window.location.origin}/images/brand/san-elysia-symbol-gold.png`,
          description: `Order ${order.orderNumber}`,
          order_id: order.razorpayOrderId,
          prefill: {
            name: customerName,
            contact: customerPhone,
            email: customerEmail || undefined,
          },
          theme: { color: '#5A3825' },
          handler: async (resp: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            try {
              await finalizeConfirmation(order, {
                orderId: order.orderId,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpayOrderId: resp.razorpay_order_id,
                razorpaySignature: resp.razorpay_signature,
              });
            } catch (err) {
              setCheckoutError(err instanceof Error ? err.message : 'Payment confirmation failed.');
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
              setCheckoutError('Payment window closed before completion. You can retry safely.');
            },
          },
        });

        rzp.on('payment.failed', (resp: { error?: { description?: string } }) => {
          setSubmitting(false);
          setCheckoutError(resp?.error?.description || 'Payment failed at gateway. Please retry.');
        });
        rzp.open();
        return;
      }

      // Development sandbox fallback when Razorpay keys are unconfigured on backend
      await finalizeConfirmation(order, {
        orderId: order.orderId,
        paymentRef: `pay_sim_${Date.now()}`,
      });
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 py-20 min-h-[65vh] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-[#EEF5F0] border border-[#C7DEC9] flex items-center justify-center text-[#2F5239] mb-5">
          <ShieldCheck size={32} />
        </div>
        <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
          ORDER CONFIRMED
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-5xl text-[#3D271D]">
          Your ritual is on its way.
        </h1>
        <p className="mt-3 text-sm text-[#685346] max-w-md leading-relaxed">
          Order <strong className="text-[#3D271D]">{confirmedOrder.orderNumber}</strong> (
          {formatPaise(confirmedOrder.totalPaise)} · {confirmedOrder.paymentMethod}) has been allocated
          to our fulfillment studio ({confirmedOrder.packagesCount}{' '}
          {confirmedOrder.packagesCount === 1 ? 'package' : 'packages'}).
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/orders/track?orderNumber=${encodeURIComponent(confirmedOrder.orderNumber)}`}>
            <Button variant="primary" size="md">
              TRACK THIS ORDER
            </Button>
          </Link>
          <Link href="/shop">
            <Button variant="secondary" size="md">
              CONTINUE BROWSING
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 py-20 text-center text-sm text-[#685346]">
        Preparing your checkout…
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 py-20 min-h-[60vh] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-[#F3ECE2] flex items-center justify-center text-[#8E7B6F] mb-4">
          <ShoppingBag size={28} strokeWidth={1.2} />
        </div>
        <h1 className="font-serif text-3xl text-[#3D271D]">Your bag is currently empty.</h1>
        <p className="mt-2 text-sm text-[#685346] max-w-sm">
          Add your chosen formulations before proceeding to checkout.
        </p>
        <Link href="/shop" className="mt-6">
          <Button variant="primary" size="md">
            EXPLORE THE COLLECTION
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 py-12 lg:py-16">
      <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
        SECURE CHECKOUT
      </p>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#3D271D]">
        Complete your order.
      </h1>

      {checkoutError && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-xs border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{checkoutError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-10 grid items-start gap-10 lg:grid-cols-[1.5fr_1fr]">
        {/* Left: Contact, OTP, Shipping & Payment */}
        <div className="space-y-8">
          {/* Contact & OTP Verification */}
          <section className="border border-[#E7DDD2] bg-[#FFFDF9] p-6 sm:p-8 rounded-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DDD2] pb-4">
              <h2 className="font-serif text-2xl text-[#3D271D]">1. Contact Information</h2>
              {contactVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF5F0] border border-[#C7DEC9] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2F5239]">
                  <Check size={12} /> Verified
                </span>
              )}
            </div>

            {/* Step 1: Primary verification field first so returning customer data auto-fills */}
            <div className="space-y-2">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D]">
                {isEmailOtp ? 'Email Address *' : 'Mobile Number *'}
              </label>
              {!contactVerified && (
                <p className="text-xs text-[#685346]">
                  {isEmailOtp
                    ? 'Verify your email first to continue. Returning customer details and saved addresses will auto-fill.'
                    : 'Verify your mobile number to auto-fill your saved details and delivery addresses.'}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  {isEmailOtp ? (
                    <>
                      <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E7B6F]" />
                      <input
                        required
                        type="email"
                        readOnly={contactVerified}
                        value={customerEmail}
                        onChange={(e) => {
                          setCustomerEmail(e.target.value);
                          if (otpSent || otpError || otpMessage) {
                            resetOtpState();
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !contactVerified && !otpSent) {
                            e.preventDefault();
                            handleSendOtp();
                          }
                        }}
                        placeholder="aarohi@example.com"
                        className={`w-full border border-[#3D271D]/20 pl-9 pr-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825] ${
                          contactVerified ? 'bg-[#F3ECE2]/60 text-[#685346]' : 'bg-[#FAF7F2]'
                        }`}
                      />
                    </>
                  ) : (
                    <>
                      <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E7B6F]" />
                      <input
                        required
                        type="tel"
                        readOnly={contactVerified}
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(e.target.value);
                          if (otpSent || otpError || otpMessage) {
                            resetOtpState();
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !contactVerified && !otpSent) {
                            e.preventDefault();
                            handleSendOtp();
                          }
                        }}
                        placeholder="9876543210"
                        className={`w-full border border-[#3D271D]/20 pl-9 pr-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825] ${
                          contactVerified ? 'bg-[#F3ECE2]/60 text-[#685346]' : 'bg-[#FAF7F2]'
                        }`}
                      />
                    </>
                  )}
                </div>
                {contactVerified ? (
                  <button
                    type="button"
                    onClick={() => resetOtpState(isEmailOtp)}
                    className="px-4 py-2.5 border border-[#3D271D]/25 bg-[#FAF7F2] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3D271D] hover:bg-[#F3ECE2] rounded-xs transition-colors cursor-pointer"
                  >
                    Change
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={otpBusy || resendCooldown > 0}
                    onClick={handleSendOtp}
                    className="px-4 py-2.5 border border-[#3D271D]/25 bg-[#F3ECE2] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3D271D] hover:bg-[#3D271D] hover:text-[#FAF7F2] rounded-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : otpSent
                        ? 'Resend OTP'
                        : isEmailOtp
                          ? 'Verify Email'
                          : 'Verify Mobile'}
                  </button>
                )}
              </div>

              {otpSent && !contactVerified && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleVerifyOtp();
                      }
                    }}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    className="w-44 border border-[#3D271D]/20 bg-[#FAF7F2] px-3 py-2 text-xs tracking-widest rounded-xs outline-none focus:border-[#5A3825]"
                  />
                  <button
                    type="button"
                    disabled={otpBusy}
                    onClick={handleVerifyOtp}
                    className="px-4 py-2 bg-[#5A3825] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] rounded-xs cursor-pointer disabled:opacity-50"
                  >
                    Verify OTP
                  </button>
                </div>
              )}

              {otpMessage && <p className="text-[11px] text-[#2F5239]">{otpMessage}</p>}
              {otpError && <p className="text-[11px] text-red-700">{otpError}</p>}
            </div>

            {(!isEmailOtp || contactVerified) && (
              <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-[#E7DDD2]/70">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Aarohi Sharma"
                    className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                  />
                </div>

                {isEmailOtp ? (
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                      Mobile Number (for delivery) *
                    </label>
                    <div className="relative">
                      <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E7B6F]" />
                      <input
                        required
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] pl-9 pr-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                      Email (for receipt)
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="aarohi@example.com"
                      className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                    />
                  </div>
                )}
              </div>
            )}

            {savedAddresses.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#685346]">
                  Saved Delivery Addresses
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className={`text-left p-3 rounded-xs border text-xs transition-colors cursor-pointer ${
                        selectedAddressId === addr.id
                          ? 'border-[#3D271D] bg-[#F3ECE2]'
                          : 'border-[#E7DDD2] bg-[#FAF7F2] hover:border-[#3D271D]/50'
                      }`}
                    >
                      <span className="font-semibold text-[#3D271D] flex items-center gap-1.5">
                        <MapPin size={12} /> {addr.type} · {addr.pincode}
                      </span>
                      <span className="block mt-1 text-[#685346] line-clamp-2">
                        {addr.addressLine1}, {addr.city}, {addr.state}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Delivery Address */}
          <section className="border border-[#E7DDD2] bg-[#FFFDF9] p-6 sm:p-8 rounded-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DDD2] pb-4">
              <h2 className="font-serif text-2xl text-[#3D271D]">2. Delivery Address</h2>
              {isEmailOtp && !contactVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#8E7B6F]">
                  <Lock size={11} /> Verify email to unlock
                </span>
              )}
            </div>

            {(!isEmailOtp || contactVerified) && (
              <>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                    Address Line 1 *
                  </label>
                  <input
                    required
                    value={addressLine1}
                    onChange={(e) => {
                      setAddressLine1(e.target.value);
                      setSelectedAddressId(null);
                    }}
                    placeholder="Flat / House No., Building, Street"
                    className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                    Landmark / Apartment (Optional)
                  </label>
                  <input
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    placeholder="Near Indiranagar Metro"
                    className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                      City *
                    </label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                      State *
                    </label>
                    <input
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Karnataka"
                      className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                      PIN Code *
                    </label>
                    <input
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="560038"
                      maxLength={6}
                      pattern="\d{6}"
                      className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D] mb-1.5">
                    Delivery Notes (Optional)
                  </label>
                  <input
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    placeholder="Leave with building concierge if away"
                    className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#3D271D] rounded-xs outline-none focus:border-[#5A3825]"
                  />
                </div>
              </>
            )}
          </section>

          {/* Payment Method */}
          <section className="border border-[#E7DDD2] bg-[#FFFDF9] p-6 sm:p-8 rounded-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DDD2] pb-4">
              <h2 className="font-serif text-2xl text-[#3D271D]">3. Payment Method</h2>
              {isEmailOtp && !contactVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#8E7B6F]">
                  <Lock size={11} /> Verify email to unlock
                </span>
              )}
            </div>

            {(!isEmailOtp || contactVerified) && (
              <div className="grid gap-3 sm:grid-cols-2">
                {allowOnlinePayment && (
                  <label
                    className={`flex items-start gap-3 p-4 rounded-xs border cursor-pointer transition-colors ${
                      paymentMethod === 'ONLINE'
                        ? 'border-[#3D271D] bg-[#F3ECE2]'
                        : 'border-[#E7DDD2] bg-[#FAF7F2]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'ONLINE'}
                      onChange={() => setPaymentMethod('ONLINE')}
                      className="mt-1 accent-[#5A3825]"
                    />
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-[#3D271D]">
                        Pay Online (Razorpay)
                      </span>
                      <span className="block mt-1 text-[11px] text-[#685346]">
                        UPI, Credit/Debit Cards, Netbanking &amp; Wallets
                      </span>
                    </div>
                  </label>
                )}

                {allowCod && (
                  <label
                    className={`flex items-start gap-3 p-4 rounded-xs border cursor-pointer transition-colors ${
                      paymentMethod === 'COD'
                        ? 'border-[#3D271D] bg-[#F3ECE2]'
                        : 'border-[#E7DDD2] bg-[#FAF7F2]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                      className="mt-1 accent-[#5A3825]"
                    />
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-[#3D271D]">
                        Cash on Delivery (COD)
                      </span>
                      <span className="block mt-1 text-[11px] text-[#685346]">
                        Pay via cash or UPI upon delivery
                      </span>
                    </div>
                  </label>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="border border-[#3D271D]/20 bg-[#F3ECE2]/80 p-7 sm:p-8 rounded-xs shadow-xs space-y-6 lg:sticky lg:top-28">
          <h2 className="font-serif text-2xl text-[#3D271D]">Order Summary</h2>

          <div className="divide-y divide-[#3D271D]/15 max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="py-3 flex items-center gap-3 first:pt-0">
                <div className="relative w-14 h-16 rounded-xs overflow-hidden bg-[#FAF7F2] border border-[#E7DDD2] shrink-0">
                  <Image src={item.image} alt={item.title} fill className="object-cover" sizes="56px" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-sm text-[#3D271D] truncate">{item.title}</p>
                  <p className="text-[10px] text-[#8E7B6F] uppercase tracking-wider">
                    Qty {item.quantity}
                    {item.variantTitle !== 'Default' ? ` · ${item.variantTitle}` : ''}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#3D271D]">
                  {formatPaise(item.pricePaise * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 border-y border-[#3D271D]/20 py-4 text-sm text-[#3D271D]">
            <div className="flex justify-between">
              <span className="text-[#685346]">Subtotal</span>
              <span>{formattedSubtotal}</span>
            </div>
            {coupon && discountPaise > 0 && (
              <div className="flex justify-between text-[#5A3825]">
                <span>Promo ({coupon.code})</span>
                <span>- {formatPaise(discountPaise)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#685346]">Insured Delivery</span>
              <span>{shippingFeePaise === 0 ? 'FREE' : formatPaise(shippingFeePaise)}</span>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-[#3D271D]/15 text-base font-semibold">
              <span>Total</span>
              <span>{formattedTotal}</span>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={submitting || (isEmailOtp && !contactVerified)}
            className="w-full flex items-center justify-center gap-2 py-4"
          >
            <Lock size={14} />
            <span>
              {submitting
                ? 'Reserving stock & processing…'
                : isEmailOtp && !contactVerified
                  ? 'Verify Email to Continue'
                  : paymentMethod === 'COD'
                    ? `Place COD Order (${formattedTotal})`
                    : `Pay ${formattedTotal}`}
            </span>
            <ArrowRight size={15} />
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[#8E7B6F]">
            <ShieldCheck size={12} className="text-[#C3A27B]" />
            <span>10-minute stock reservation · 30-day guarantee</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
