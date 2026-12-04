import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Banknote, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useCart } from '../context/CartContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { apiRequest, formatINR } from '../services/api.ts';
import { Address, Order } from '../types/index.ts';

export const CheckoutPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const initialCoupon = (location.state as { couponCode?: string; discount?: number } | null) || {};
  const [couponCode, setCouponCode] = useState(initialCoupon.couponCode || '');
  const [discount, setDiscount] = useState(initialCoupon.discount || 0);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [placingOrder, setPlacingOrder] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pinCode: '',
    deliveryInstructions: '',
    saveAddress: true,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      showToast('Please sign in to complete your order', 'info');
      navigate('/signin', { state: { from: '/checkout' } });
      return;
    }
    if (user) {
      setForm((f) => ({ ...f, fullName: f.fullName || user.name, phone: f.phone || user.phone || '' }));
      apiRequest<{ addresses: Address[] }>('/addresses')
        .then((d) => {
          setAddresses(d.addresses);
          if (d.addresses.length > 0) {
            const def = d.addresses.find((a) => a.isDefault) || d.addresses[0];
            setSelectedAddressId(def._id);
          }
        })
        .catch(() => {});
    }
  }, [user, authLoading, navigate, showToast]);

  const shippingCharge = Math.max(0, subtotal - discount) >= 999 || subtotal === 0 ? 0 : 79;
  const totalAmount = Math.max(0, subtotal - discount) + shippingCharge;

  const getShippingAddressPayload = () => {
    if (selectedAddressId !== 'new') {
      const addr = addresses.find((a) => a._id === selectedAddressId);
      if (addr) {
        return {
          fullName: addr.fullName,
          phone: addr.phone,
          street: addr.street,
          landmark: addr.landmark,
          city: addr.city,
          state: addr.state,
          pinCode: addr.pinCode,
          deliveryInstructions: form.deliveryInstructions,
        };
      }
    }
    return {
      fullName: form.fullName,
      phone: form.phone,
      street: form.street,
      landmark: form.landmark,
      city: form.city,
      state: form.state,
      pinCode: form.pinCode,
      deliveryInstructions: form.deliveryInstructions,
    };
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await apiRequest<{ coupon: { code: string }; discount: number }>('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      setDiscount(res.discount);
      setCouponCode(res.coupon.code);
      showToast(`Coupon ${res.coupon.code} applied`);
    } catch (err) {
      setDiscount(0);
      showToast((err as Error).message, 'error');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return showToast('Your bag is empty', 'error');

    const shippingAddress = getShippingAddressPayload();
    if (
      !shippingAddress.fullName.trim() ||
      !shippingAddress.phone.trim() ||
      !shippingAddress.street.trim() ||
      !shippingAddress.city.trim() ||
      !shippingAddress.state.trim() ||
      !shippingAddress.pinCode.trim()
    ) {
      return showToast('Please complete all required delivery address fields', 'error');
    }

    setPlacingOrder(true);
    try {
      if (selectedAddressId === 'new' && form.saveAddress) {
        await apiRequest('/addresses', {
          method: 'POST',
          body: JSON.stringify({ ...shippingAddress, isDefault: addresses.length === 0 }),
        }).catch(() => {});
      }

      const itemPayload = items.map((i) => ({
        productId: i.product,
        size: i.size,
        quantity: i.quantity,
      }));

      // Cash on Delivery
      const res = await apiRequest<{ order: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: itemPayload,
          shippingAddress,
          couponCode,
          paymentMethod: 'cod',
        }),
      });
      await clearCart();
      navigate(`/order-success/${res.order._id}`, { state: { order: res.order } });
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="bg-[#FAF4EC] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#2A2118] pb-6 border-b border-[#2A2118]/12">
          Checkout
        </h1>

        <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Address & Payment */}
          <div className="lg:col-span-7 space-y-8">
            <section className="p-6 rounded-2xl bg-[#F2E6D3]/55 border border-[#2A2118]/12 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-xl text-[#2A2118]">1. Delivery Address</h2>
                {addresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedAddressId('new')}
                    className="text-xs font-medium text-[#8A5F33] hover:text-[#2A2118] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Use New Address</span>
                  </button>
                )}
              </div>

              {addresses.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => (
                    <label
                      key={addr._id}
                      className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                        selectedAddressId === addr._id
                          ? 'bg-[#FAF4EC] border-[#C79A67] ring-1 ring-[#C79A67]'
                          : 'bg-[#FAF4EC]/60 border-[#2A2118]/12'
                      }`}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === addr._id}
                        onChange={() => setSelectedAddressId(addr._id)}
                        className="sr-only"
                      />
                      <p className="font-medium text-sm text-[#2A2118]">{addr.fullName}</p>
                      <p className="text-xs text-[#5E4E3E] mt-1">{addr.street}</p>
                      <p className="text-xs text-[#5E4E3E]">
                        {addr.city}, {addr.state} – {addr.pinCode}
                      </p>
                      <p className="text-xs text-[#5E4E3E] mt-1 tabular-nums">{addr.phone}</p>
                    </label>
                  ))}
                </div>
              )}

              {selectedAddressId === 'new' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <input
                    required
                    placeholder="Full Name *"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="Phone Number *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="Street Address, House / Flat No. *"
                    value={form.street}
                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    placeholder="Landmark (optional)"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="City *"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="State *"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="PIN Code *"
                    value={form.pinCode}
                    onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <label className="sm:col-span-2 flex items-center gap-2 text-xs text-[#5E4E3E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.saveAddress}
                      onChange={(e) => setForm({ ...form, saveAddress: e.target.checked })}
                      className="accent-[#C79A67]"
                    />
                    <span>Save this address to my account</span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">
                  Delivery Instructions (optional)
                </label>
                <input
                  type="text"
                  value={form.deliveryInstructions}
                  onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
                  placeholder="Leave with concierge, call upon arrival..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
              </div>
            </section>

            {/* Payment Method */}
            <section className="p-6 rounded-2xl bg-[#F2E6D3]/55 border border-[#2A2118]/12 space-y-4">
              <h2 className="font-serif-display text-xl text-[#2A2118]">2. Payment Method</h2>

              <div className="space-y-3">
                <label className="flex items-start gap-3.5 p-4 rounded-xl border bg-[#FAF4EC] border-[#C79A67] ring-1 ring-[#C79A67]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked
                    readOnly
                    className="mt-1 accent-[#C79A67]"
                  />
                  <Banknote className="w-5 h-5 text-[#8A5F33] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-[#2A2118]">Cash on Delivery (COD)</p>
                    <p className="text-xs text-[#5E4E3E] mt-0.5">
                      Pay by cash or UPI upon delivery at your doorstep.
                    </p>
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5 p-6 rounded-2xl bg-[#F2E6D3]/70 border border-[#2A2118]/12 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-serif-display text-xl text-[#2A2118]">Order Summary</h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={item.image} alt="" className="w-12 h-12 rounded-md object-cover bg-[#FAF4EC] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-[#2A2118] truncate">{item.name}</p>
                      <p className="text-xs text-[#5E4E3E]">
                        {item.size} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium tabular-nums shrink-0">{formatINR(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-3 border-t border-[#2A2118]/10">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Promo code (e.g. HIVEN10)"
                className="flex-1 px-3 py-2 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-xs uppercase"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="px-4 py-2 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-xs font-medium cursor-pointer"
              >
                Apply
              </button>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#2A2118]/10 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#5E4E3E]">Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Discount</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5E4E3E]">Shipping</span>
                <span>{shippingCharge === 0 ? 'Complimentary' : formatINR(shippingCharge)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#2A2118]/12 text-lg font-semibold">
                <span>Payable Total</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placingOrder || items.length === 0}
              className="w-full py-3.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] transition-colors cursor-pointer disabled:opacity-50"
            >
              {placingOrder ? 'Processing Order...' : `Place Order (${formatINR(totalAmount)})`}
            </button>

            <p className="text-[11px] text-[#5E4E3E] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C79A67]" />
              <span>All totals verified server-side · No card details stored</span>
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
};
