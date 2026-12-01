'use client';

import * as React from 'react';
import Link from 'next/link';
import { Check, Mail, MapPin, Phone, Plus, PackageSearch, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/cart/cart-context';
import { CustomerAddressDTO } from '@/lib/backend/contracts/storefront';

export default function AccountPage() {
  const { otpVerificationChannel } = useCart();
  const isEmailOtp = otpVerificationChannel === 'EMAIL';

  const [phone, setPhone] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [otpSent, setOtpSent] = React.useState(false);
  const [otp, setOtp] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [customer, setCustomer] = React.useState<{
    id: string;
    name: string;
    phone: string;
    email: string;
  } | null>(null);
  const [addresses, setAddresses] = React.useState<CustomerAddressDTO[]>([]);

  // New address form
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [addrName, setAddrName] = React.useState('');
  const [addrLine1, setAddrLine1] = React.useState('');
  const [addrLine2, setAddrLine2] = React.useState('');
  const [addrCity, setAddrCity] = React.useState('');
  const [addrState, setAddrState] = React.useState('Karnataka');
  const [addrPincode, setAddrPincode] = React.useState('');
  const [addrType, setAddrType] = React.useState<'HOME' | 'WORK' | 'OTHER'>('HOME');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch('/api/storefront/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEmailOtp
            ? { channel: 'EMAIL', email: email.trim(), purpose: 'ACCOUNT' }
            : { channel: 'PHONE', phone: phone.trim(), purpose: 'ACCOUNT' }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Unable to send OTP.');
      }
      setOtpSent(true);
      setMessage(
        json.devOtp
          ? `OTP sent! (Dev code: ${json.devOtp})`
          : isEmailOtp
            ? 'A 6-digit code has been sent to your email address.'
            : 'A 6-digit code has been sent to your mobile number.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/storefront/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEmailOtp
            ? { channel: 'EMAIL', email: email.trim(), otp: otp.trim() }
            : { channel: 'PHONE', phone: phone.trim(), otp: otp.trim() }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Invalid OTP.');
      }
      setCustomer(json.data.customer);
      setAddresses(json.data.addresses || []);
      setAddrName(json.data.customer?.name || '');
      setMessage('Signed in successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/storefront/customer/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: customer.phone,
          name: addrName,
          addressLine1: addrLine1,
          addressLine2: addrLine2 || undefined,
          city: addrCity,
          state: addrState,
          pincode: addrPincode,
          type: addrType,
          isDefault: addresses.length === 0,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Unable to save address.');
      }
      setAddresses((prev) => [json.data, ...prev]);
      setShowAddForm(false);
      setAddrLine1('');
      setAddrLine2('');
      setAddrCity('');
      setAddrPincode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save address.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 py-14 lg:py-20 min-h-[65vh]">
      <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#685346]">
        SAN ELYSIA MEMBER CARE
      </p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#3D271D]">
          Your account &amp; addresses.
        </h1>
        <Link
          href="/orders/track"
          className="inline-flex items-center gap-2 border-b border-[#3D271D]/30 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#3D271D] hover:border-[#3D271D]"
        >
          <PackageSearch size={15} />
          <span>Track an order</span>
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 max-w-lg flex items-center gap-2 rounded-xs border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {!customer ? (
        <div className="mt-10 max-w-md border border-[#E7DDD2] bg-[#FFFDF9] p-7 sm:p-8 rounded-xs space-y-5">
          <h2 className="font-serif text-2xl text-[#3D271D]">
            {isEmailOtp ? 'Sign in with email OTP' : 'Sign in with mobile OTP'}
          </h2>
          <p className="text-xs text-[#685346] leading-relaxed">
            {isEmailOtp
              ? 'Verify your email address to view your saved delivery addresses and sync your ritual bag across checkout.'
              : 'Verify your mobile number to view your saved delivery addresses and sync your ritual bag across checkout.'}
          </p>

          <form onSubmit={handleSendOtp} className="space-y-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D]">
              {isEmailOtp ? 'Email Address' : 'Mobile Number'}
            </label>
            <div className="relative">
              {isEmailOtp ? (
                <>
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E7B6F]" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setOtpSent(false);
                    }}
                    placeholder="aarohi@example.com"
                    className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] pl-9 pr-3.5 py-2.5 text-sm rounded-xs outline-none"
                  />
                </>
              ) : (
                <>
                  <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E7B6F]" />
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setOtpSent(false);
                    }}
                    placeholder="9876543210"
                    className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] pl-9 pr-3.5 py-2.5 text-sm rounded-xs outline-none"
                  />
                </>
              )}
            </div>
            <Button type="submit" variant="secondary" size="sm" disabled={busy}>
              {otpSent ? 'Resend 6-digit OTP' : 'Send 6-digit OTP'}
            </Button>
          </form>

          {otpSent && (
            <form onSubmit={handleVerifyOtp} className="space-y-3 border-t border-[#E7DDD2] pt-4">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#3D271D]">
                Enter 6-digit OTP
              </label>
              <input
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className="w-full border border-[#3D271D]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm tracking-widest rounded-xs outline-none"
              />
              <Button type="submit" variant="primary" size="md" className="w-full" disabled={busy}>
                Verify &amp; Continue
              </Button>
            </form>
          )}

          {message && <p className="text-xs text-[#2F5239]">{message}</p>}
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
          <section className="border border-[#E7DDD2] bg-[#F3ECE2]/60 p-6 sm:p-8 rounded-xs space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5F0] border border-[#C7DEC9] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2F5239]">
              <Check size={12} /> Verified Shopper
            </div>
            <h2 className="font-serif text-2xl text-[#3D271D]">
              {customer.name || 'SAN ELYSIA Guest'}
            </h2>
            <p className="text-sm text-[#685346]">{customer.phone}</p>
            {customer.email && <p className="text-xs text-[#8E7B6F]">{customer.email}</p>}
          </section>

          <section className="border border-[#E7DDD2] bg-[#FFFDF9] p-6 sm:p-8 rounded-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[#E7DDD2] pb-4">
              <h2 className="font-serif text-2xl text-[#3D271D]">Saved Delivery Addresses</h2>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5A3825] cursor-pointer"
              >
                <Plus size={14} /> Add Address
              </button>
            </div>

            {showAddForm && (
              <form onSubmit={handleSaveAddress} className="space-y-3 bg-[#FAF7F2] p-4 border border-[#E7DDD2] rounded-xs">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    placeholder="Recipient Name"
                    className="border border-[#3D271D]/20 bg-white px-3 py-2 text-xs rounded-xs outline-none"
                  />
                  <select
                    value={addrType}
                    onChange={(e) => setAddrType(e.target.value as 'HOME' | 'WORK' | 'OTHER')}
                    className="border border-[#3D271D]/20 bg-white px-3 py-2 text-xs rounded-xs outline-none"
                  >
                    <option value="HOME">HOME</option>
                    <option value="WORK">WORK</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>
                <input
                  required
                  value={addrLine1}
                  onChange={(e) => setAddrLine1(e.target.value)}
                  placeholder="Address Line 1"
                  className="w-full border border-[#3D271D]/20 bg-white px-3 py-2 text-xs rounded-xs outline-none"
                />
                <input
                  value={addrLine2}
                  onChange={(e) => setAddrLine2(e.target.value)}
                  placeholder="Landmark (Optional)"
                  className="w-full border border-[#3D271D]/20 bg-white px-3 py-2 text-xs rounded-xs outline-none"
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City"
                    className="border border-[#3D271D]/20 bg-white px-3 py-2 text-xs rounded-xs outline-none"
                  />
                  <input
                    required
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="State"
                    className="border border-[#3D271D]/20 bg-white px-3 py-2 text-xs rounded-xs outline-none"
                  />
                  <input
                    required
                    value={addrPincode}
                    onChange={(e) => setAddrPincode(e.target.value)}
                    placeholder="6-digit PIN"
                    maxLength={6}
                    pattern="\d{6}"
                    className="border border-[#3D271D]/20 bg-white px-3 py-2 text-xs rounded-xs outline-none"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm" disabled={busy}>
                  Save Address
                </Button>
              </form>
            )}

            {addresses.length === 0 ? (
              <p className="text-xs text-[#8E7B6F]">No saved addresses yet.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <div key={addr.id} className="p-4 rounded-xs border border-[#E7DDD2] bg-[#FAF7F2] text-xs space-y-1">
                    <p className="font-semibold text-[#3D271D] flex items-center gap-1.5">
                      <MapPin size={12} /> {addr.type} · {addr.name}
                    </p>
                    <p className="text-[#685346]">{addr.addressLine1}</p>
                    {addr.addressLine2 && <p className="text-[#685346]">{addr.addressLine2}</p>}
                    <p className="text-[#685346]">
                      {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
