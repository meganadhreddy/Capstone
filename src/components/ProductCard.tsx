import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types/index.ts';
import { formatINR } from '../services/api.ts';
import { useCart } from '../context/CartContext.tsx';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const cardRef = useRef<HTMLElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const wishlisted = wishlistIds.includes(product._id);
  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 9;
    const rotX = -(py - 0.5) * 7;
    card.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(280px circle at ${px * 100}% ${py * 100}%, rgba(255, 244, 214, 0.34), transparent 70%)`;
    }
  };

  const handlePointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = '';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <article
      ref={cardRef}
      data-cursor="tilt"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="cursor-tilt-card group relative flex flex-col bg-[#FAF4EC] border border-[#2A2118]/12 rounded-xl overflow-hidden hover:shadow-xl"
    >
      {/* Golden specular cursor sheen */}
      <div
        ref={sheenRef}
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300"
      />

      {/* Image container */}
      <div className="relative aspect-[4/3] bg-[#F2E6D3] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F2E6D3] to-[#C79A67]/25">
              <span className="font-serif-display text-lg text-[#2A2118]">{product.name}</span>
            </div>
          )}
        </Link>

        {/* Top-right floating actions */}
        <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
              wishlisted
                ? 'bg-[#2B1F14] text-[#C79A67] border-[#2B1F14]'
                : 'bg-[#FAF4EC]/95 text-[#2A2118] border-[#2A2118]/12 hover:bg-[#F2E6D3]'
            }`}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#FAF4EC]/95 text-[#2A2118] border border-[#2A2118]/12 hover:bg-[#F2E6D3] transition-colors cursor-pointer"
              aria-label="Quick view"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#5E4E3E]">
            <span className="uppercase tracking-[0.1em] truncate">{product.category}</span>
            <span className="flex items-center gap-1 text-[#2A2118] font-medium tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-[#C79A67] text-[#C79A67]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block mt-1.5 font-serif-display text-lg font-medium text-[#2A2118] hover:text-[#8A5F33] transition-colors leading-snug"
          >
            {product.name}
          </Link>

          <p className="mt-1.5 text-sm text-[#5E4E3E] line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        <div className="pt-2 border-t border-[#2A2118]/8 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-semibold text-[#2A2118]">{formatINR(effectivePrice)}</span>
            {hasDiscount && (
              <span className="text-xs text-[#5E4E3E] line-through">{formatINR(product.price)}</span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, product.sizes[0]?.label, 1)}
            className="px-3.5 py-2 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-xs font-medium hover:bg-[#3d2d1d] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{product.stock > 0 ? 'Add to Cart' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
