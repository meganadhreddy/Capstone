import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext.tsx';
import { apiRequest, formatINR } from '../services/api.ts';
import { useToast } from '../context/ToastContext.tsx';

export const CartPage: React.FC = () => {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [applying, setApplying] = useState(false);

  const shippingCharge = subtotal - discount >= 999 || subtotal === 0 ? 0 : 79;
  const finalTotal = Math.max(0, subtotal - discount) + shippingCharge;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplying(true);
    try {
      const res = await apiRequest<{ coupon: { code: string }; discount: number }>('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      setDiscount(res.discount);
      setAppliedCoupon(res.coupon.code);
      showToast(`Coupon ${res.coupon.code} applied (-${formatINR(res.discount)})`);
    } catch (err) {
      setDiscount(0);
      setAppliedCoupon('');
      showToast((err as Error).message, 'error');
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-[#FAF4EC] min-h-[75vh] py-20 px-4 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-[#F2E6D3] border border-[#C79A67]/30 flex items-center justify-center mb-5">
          <ShoppingBag className="w-8 h-8 text-[#8A5F33]" />
        </div>
        <h1 className="font-serif-display text-3xl text-[#2A2118]">Your Shopping Cart is Empty</h1>
        <p className="text-sm text-[#5E4E3E] mt-2 max-w-md">
          Discover raw wildflower honey, stone-ground hazelnut spreads, and single-origin chocolates in our boutique.
        </p>
        <Link
          to="/shop"
          className="mt-6 px-7 py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d]"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF4EC] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#2A2118] pb-6 border-b border-[#2A2118]/12">
          Shopping Bag
        </h1>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="p-4 sm:p-5 rounded-xl bg-[#F2E6D3]/50 border border-[#2A2118]/10 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <Link
                  to={`/product/${item.slug}`}
                  className="w-24 h-20 rounded-lg overflow-hidden bg-[#FAF4EC] shrink-0 border border-[#2A2118]/10"
                >
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    className="font-serif-display text-lg text-[#2A2118] hover:text-[#8A5F33]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#5E4E3E] mt-0.5">{item.size}</p>
                  <p className="text-sm font-medium text-[#2A2118] mt-1 tabular-nums">{formatINR(item.unitPrice)} each</p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="flex items-center border border-[#2A2118]/20 rounded-lg bg-[#FAF4EC]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="p-2 hover:bg-[#F2E6D3] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-medium tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="p-2 hover:bg-[#F2E6D3] cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-semibold text-base text-[#2A2118] tabular-nums min-w-[75px] text-right">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item._id)}
                    className="p-2 text-[#5E4E3E] hover:text-rose-700 cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="pt-2">
              <Link to="/shop" className="text-sm text-[#8A5F33] hover:text-[#2A2118] underline">
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4 p-6 rounded-2xl bg-[#F2E6D3]/70 border border-[#2A2118]/12 space-y-5">
            <h2 className="font-serif-display text-xl text-[#2A2118]">Order Summary</h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E]">
                Promo Code (try HIVEN10 or HONEY15)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#5E4E3E] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter code"
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-xs uppercase focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={applying}
                  className="px-4 py-2 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-xs font-medium cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </form>

            <div className="space-y-2.5 pt-3 border-t border-[#2A2118]/10 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#5E4E3E]">Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Discount ({appliedCoupon})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5E4E3E]">Shipping</span>
                <span>{shippingCharge === 0 ? 'Complimentary' : formatINR(shippingCharge)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#2A2118]/12 text-base font-semibold">
                <span>Total</span>
                <span>{formatINR(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout', { state: { couponCode: appliedCoupon, discount } })}
              className="w-full py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};
