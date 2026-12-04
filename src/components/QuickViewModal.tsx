import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, ShoppingBag, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { Product } from '../types/index.ts';
import { formatINR } from '../services/api.ts';
import { useCart } from '../context/CartContext.tsx';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const activeSize = selectedSize || product.sizes[0]?.label || 'Standard';
  const sizeObj = product.sizes.find((s) => s.label === activeSize) || product.sizes[0];
  const basePrice = product.discountPrice ?? product.price;
  const unitPrice = basePrice + (sizeObj?.priceDelta || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#2A2118]/60" onClick={onClose} />
      <div className="relative z-10 max-w-3xl w-full bg-[#FAF4EC] rounded-2xl border border-[#2A2118]/15 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-10 p-2 rounded-lg bg-[#FAF4EC]/90 text-[#2A2118] hover:bg-[#F2E6D3] cursor-pointer"
          aria-label="Close preview"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#F2E6D3] aspect-[4/3] md:aspect-auto md:h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#5E4E3E]">
              <span className="uppercase tracking-[0.1em]">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 text-[#2A2118]">
                <Star className="w-3.5 h-3.5 fill-[#C79A67] text-[#C79A67]" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <h3 className="mt-2 font-serif-display text-2xl font-medium text-[#2A2118] leading-snug">
              {product.name}
            </h3>

            <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
              <span className="text-xl font-semibold text-[#2A2118]">{formatINR(unitPrice)}</span>
              {product.discountPrice && (
                <span className="text-sm text-[#5E4E3E] line-through">
                  {formatINR(product.price + (sizeObj?.priceDelta || 0))}
                </span>
              )}
            </div>

            <p className="mt-3 text-sm text-[#5E4E3E] leading-relaxed">{product.shortDescription}</p>

            {product.sizes.length > 0 && (
              <div className="mt-5">
                <p className="text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-2">Select Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setSelectedSize(s.label)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        activeSize === s.label
                          ? 'bg-[#2B1F14] text-[#FAF4EC] border-[#2B1F14]'
                          : 'bg-white/60 text-[#2A2118] border-[#2A2118]/20 hover:bg-[#F2E6D3]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#2A2118]/10">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#2A2118]/20 rounded-lg bg-white/60">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-[#F2E6D3] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="p-2.5 hover:bg-[#F2E6D3] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={async () => {
                  await addToCart(product, activeSize, quantity);
                  onClose();
                }}
                className="flex-1 py-2.5 px-5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
              </button>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="w-full py-2 text-xs font-medium text-[#8A5F33] hover:text-[#2A2118] flex items-center justify-center gap-1"
            >
              <span>Inspect in 360° 3D &amp; Full Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
