import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.tsx';
import { formatINR } from '../services/api.ts';

export const CartDrawer: React.FC = () => {
  const { items, drawerOpen, setDrawerOpen, updateQuantity, removeItem, subtotal, itemCount } = useCart();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const freeShippingRemaining = Math.max(0, 999 - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#2A2118]/50 transition-opacity"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-[#FAF4EC] text-[#2A2118] h-full flex flex-col shadow-2xl border-l border-[#2A2118]/15">
        <div className="px-6 py-5 border-b border-[#2A2118]/10 flex items-center justify-between">
          <div>
            <h2 className="font-serif-display text-xl font-medium">Your Shopping Bag</h2>
            <p className="text-xs text-[#5E4E3E] mt-0.5 tabular-nums">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-lg hover:bg-[#F2E6D3] text-[#2A2118] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shipping threshold progress */}
        <div className="px-6 py-3 bg-[#F2E6D3]/70 border-b border-[#2A2118]/10 text-xs text-[#2A2118]">
          {freeShippingRemaining === 0 ? (
            <p className="font-medium text-[#2A2118]">Complimentary insured shipping unlocked.</p>
          ) : (
            <p>Add <span className="font-semibold tabular-nums">{formatINR(freeShippingRemaining)}</span> more for complimentary shipping.</p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F2E6D3] flex items-center justify-center mb-4 border border-[#C79A67]/30">
                <ShoppingBag className="w-7 h-7 text-[#8A5F33]" />
              </div>
              <h3 className="font-serif-display text-xl text-[#2A2118]">Your bag is empty</h3>
              <p className="text-sm text-[#5E4E3E] mt-2 max-w-xs">
                Explore our raw wildflower honeys, stone-ground hazelnut spreads, and single-origin chocolates.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/shop');
                }}
                className="mt-6 px-6 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] cursor-pointer"
              >
                Explore Boutique
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item._id} className="flex gap-4 pb-5 border-b border-[#2A2118]/10 last:border-0">
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-[#F2E6D3] shrink-0 border border-[#2A2118]/10"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="font-serif-display text-sm font-medium text-[#2A2118] hover:text-[#8A5F33] line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item._id)}
                      className="text-[#5E4E3E] hover:text-rose-700 p-1 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#5E4E3E] mt-0.5">{item.size}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center border border-[#2A2118]/20 rounded-md bg-white/60">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="p-1.5 text-[#2A2118] hover:bg-[#F2E6D3] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="p-1.5 text-[#2A2118] hover:bg-[#F2E6D3] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#2A2118]/10 bg-[#F2E6D3]/60 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5E4E3E]">Subtotal</span>
              <span className="font-semibold text-base tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/cart');
                }}
                className="py-2.5 px-4 rounded-lg border border-[#2A2118]/25 text-sm font-medium text-[#2A2118] hover:bg-[#F2E6D3] transition-colors cursor-pointer"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="py-2.5 px-4 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
