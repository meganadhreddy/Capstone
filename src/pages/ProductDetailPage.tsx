import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Minus, Plus, Box, Image as ImageIcon, Check } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api.ts';
import { Product, Review } from '../types/index.ts';
import { useCart } from '../context/CartContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { ThreeProductViewer } from '../components/ThreeProductViewer.tsx';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest<{ product: Product; reviews: Review[] }>(`/products/${id}`)
      .then((d) => {
        setProduct(d.product);
        setReviews(d.reviews);
        setSelectedSize(d.product.sizes[0]?.label || 'Standard');
        setActiveImgIdx(0);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="h-[480px] rounded-2xl bg-[#F2E6D3] animate-pulse" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 bg-[#F2E6D3] animate-pulse rounded" />
          <div className="h-6 w-1/3 bg-[#F2E6D3] animate-pulse rounded" />
          <div className="h-32 bg-[#F2E6D3] animate-pulse rounded" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto py-24 px-4 text-center">
        <h1 className="font-serif-display text-3xl text-[#2A2118]">Product not found</h1>
        <Link to="/shop" className="mt-4 inline-block px-6 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm">
          Return to Boutique
        </Link>
      </div>
    );
  }

  const sizeObj = product.sizes.find((s) => s.label === selectedSize) || product.sizes[0];
  const basePrice = product.discountPrice ?? product.price;
  const effectivePrice = basePrice + (sizeObj?.priceDelta || 0);
  const originalPrice = product.price + (sizeObj?.priceDelta || 0);
  const wishlisted = wishlistIds.includes(product._id);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to share a review', 'info');
      navigate('/signin');
      return;
    }
    setSubmittingRev(true);
    try {
      const res = await apiRequest<{ review: Review }>('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          productId: product._id,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      setReviews((prev) => [res.review, ...prev]);
      setRevTitle('');
      setRevComment('');
      showToast('Thank you for your review');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  return (
    <div className="bg-[#FAF4EC] py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-xs text-[#5E4E3E] mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#2A2118]">Home</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.categorySlug}`} className="hover:text-[#2A2118]">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#2A2118] font-medium truncate">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Gallery + 360° 3D Viewer */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex p-1 rounded-lg bg-[#F2E6D3] border border-[#2A2118]/12">
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'photo' ? 'bg-[#2B1F14] text-[#FAF4EC]' : 'text-[#2A2118]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Studio View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    viewMode === '3d' ? 'bg-[#2B1F14] text-[#FAF4EC]' : 'text-[#2A2118]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>Interactive 360° 3D</span>
                </button>
              </div>
            </div>

            {viewMode === '3d' ? (
              <ThreeProductViewer
                modelType={product.model3DType}
                productName={product.name}
                fallbackImage={product.images[0]}
                heightClass="h-[420px] sm:h-[520px]"
              />
            ) : (
              <div
                data-cursor="tilt"
                onPointerMove={(e) => {
                  if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                  const el = e.currentTarget;
                  const rect = el.getBoundingClientRect();
                  const px = (e.clientX - rect.left) / rect.width - 0.5;
                  const py = (e.clientY - rect.top) / rect.height - 0.5;
                  el.style.transform = `perspective(1000px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg)`;
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.transform = '';
                }}
                className="cursor-tilt-card rounded-2xl overflow-hidden bg-[#F2E6D3] border border-[#2A2118]/12 aspect-[4/3] shadow-sm hover:shadow-xl"
              >
                <img
                  src={product.images[activeImgIdx] || product.images[0]}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>
            )}

            {viewMode === 'photo' && product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`w-20 h-16 rounded-lg overflow-hidden border-2 cursor-pointer ${
                      activeImgIdx === i ? 'border-[#C79A67]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-3 text-xs text-[#5E4E3E]">
                <span className="uppercase tracking-[0.14em] text-[#8A5F33] font-medium">{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1 text-[#2A2118] font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#C79A67] text-[#C79A67]" />
                  {product.rating.toFixed(1)} ({reviews.length || product.reviewCount} reviews)
                </span>
              </div>

              <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-normal text-[#2A2118] leading-tight">
                {product.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-semibold text-[#2A2118]">{formatINR(effectivePrice)}</span>
                {product.discountPrice && product.discountPrice < product.price && (
                  <>
                    <span className="text-base text-[#5E4E3E] line-through">{formatINR(originalPrice)}</span>
                    <span className="text-xs font-medium text-[#8A5F33]">
                      Save {Math.round(((originalPrice - effectivePrice) / originalPrice) * 100)}%
                    </span>
                  </>
                )}
              </div>

              <p className="mt-2 text-xs font-medium text-[#5E4E3E]">
                {product.stock > 5 ? (
                  <span className="text-emerald-800">In Stock · Ships within 24 hours</span>
                ) : product.stock > 0 ? (
                  <span className="text-amber-800">Only {product.stock} jars remaining in this batch</span>
                ) : (
                  <span className="text-rose-700">Currently Sold Out</span>
                )}
              </p>
            </div>

            <p className="text-base text-[#4A3D30] leading-relaxed">{product.description}</p>

            {/* Size selector */}
            {product.sizes.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#5E4E3E] mb-2.5">Select Weight / Edition</p>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setSelectedSize(s.label)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                        selectedSize === s.label
                          ? 'bg-[#2B1F14] text-[#FAF4EC] border-[#2B1F14]'
                          : 'bg-[#F2E6D3]/50 text-[#2A2118] border-[#2A2118]/18 hover:bg-[#F2E6D3]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#2A2118]/20 rounded-lg bg-[#F2E6D3]/40">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 hover:bg-[#F2E6D3] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-medium tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="p-3 hover:bg-[#F2E6D3] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product, selectedSize, quantity)}
                  className="flex-1 py-3 px-6 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                    wishlisted
                      ? 'bg-[#2B1F14] text-[#C79A67] border-[#2B1F14]'
                      : 'border-[#2A2118]/20 text-[#2A2118] hover:bg-[#F2E6D3]'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-4.5 h-4.5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={async () => {
                  await addToCart(product, selectedSize, quantity, false);
                  navigate('/checkout');
                }}
                className="w-full py-3 rounded-lg bg-[#C79A67] text-[#2A2118] text-sm font-semibold hover:bg-[#b58754] transition-colors cursor-pointer disabled:opacity-40"
              >
                Buy Now
              </button>
            </div>

            {/* Ingredients */}
            <div className="pt-6 border-t border-[#2A2118]/12">
              <h2 className="font-serif-display text-lg font-medium text-[#2A2118] mb-3">
                Pure Ingredients
              </h2>
              <ul className="space-y-2">
                {product.ingredients.map((ing) => (
                  <li key={ing} className="flex items-center gap-2.5 text-sm text-[#4A3D30]">
                    <Check className="w-4 h-4 text-[#C79A67] shrink-0" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="mt-20 pt-14 border-t border-[#2A2118]/12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-serif-display text-2xl text-[#2A2118]">Customer Reviews</h2>
            <p className="text-sm text-[#5E4E3E] mt-1">Share your tasting notes with the HIVEN community.</p>

            <form onSubmit={handleReviewSubmit} className="mt-6 p-6 rounded-xl bg-[#F2E6D3]/60 border border-[#2A2118]/12 space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#5E4E3E] mb-2">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRevRating(star)}
                      className="p-1 cursor-pointer"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= revRating ? 'fill-[#C79A67] text-[#C79A67]' : 'text-[#2A2118]/25'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Review headline (optional)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none"
              />
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Write your experience..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingRev}
                className="px-5 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] cursor-pointer disabled:opacity-60"
              >
                {submittingRev ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#5E4E3E] py-8">No reviews yet. Be the first to review this batch.</p>
            ) : (
              reviews.map((r) => (
                <div key={r._id} className="p-6 rounded-xl bg-[#F2E6D3]/45 border border-[#2A2118]/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[#C79A67]">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-[#5E4E3E]">
                      {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  {r.title && <h3 className="font-serif-display text-base font-medium text-[#2A2118]">{r.title}</h3>}
                  <p className="text-sm text-[#4A3D30] leading-relaxed">{r.comment}</p>
                  <p className="text-xs text-[#5E4E3E]">
                    {r.userName} {r.verifiedPurchase ? '· Verified Buyer' : ''}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
