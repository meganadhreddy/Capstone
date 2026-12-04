import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, ShieldCheck, Droplets, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { HivenHeroStage } from '../components/HivenHeroStage.tsx';
import { ThreeProductViewer } from '../components/ThreeProductViewer.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { QuickViewModal } from '../components/QuickViewModal.tsx';
import { apiRequest } from '../services/api.ts';
import { Category, Model3DType, Product, Review } from '../types/index.ts';
import { useToast } from '../context/ToastContext.tsx';

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<'featured' | 'bestSeller' | 'newArrival'>('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [active3DModel, setActive3DModel] = useState<Model3DType>('honey-jar');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    apiRequest<{ products: Product[] }>('/products?limit=24')
      .then((d) => setProducts(d.products))
      .catch(() => {});
    apiRequest<{ categories: Category[] }>('/categories')
      .then((d) => setCategories(d.categories))
      .catch(() => {});
    apiRequest<{ reviews: Review[] }>('/reviews')
      .then((d) => setReviews(d.reviews.slice(0, 4)))
      .catch(() => {});
  }, []);

  const displayedProducts = products.filter((p) => p[activeTab]).slice(0, 6);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await apiRequest<{ message: string }>('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail }),
      });
      showToast(res.message);
      setNewsletterEmail('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="bg-[#FAF4EC] text-[#2A2118]">
      {/* 1. Original HIVEN Cinematic Stage */}
      <HivenHeroStage
        onExploreClick={() => {
          document.getElementById('studio-3d')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* 2. Interactive 3D Product Atelier */}
      <section id="studio-3d" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">
              Interactive 3D Atelier
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-[#2A2118] text-balance">
              Inspect every vessel in three dimensions.
            </h2>
            <p className="text-base text-[#5E4E3E] leading-relaxed">
              Move your cursor or drag to inspect our signature Hero Honey Jar with golden nectar drip, explore the Nutella hazelnut cocoa spread, or turn single-origin 70% dark chocolate in 360° 3D.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#2A2118]/10">
              <div>
                <Droplets className="w-5 h-5 text-[#C79A67] mb-1.5" />
                <p className="text-sm font-medium text-[#2A2118]">Unheated</p>
                <p className="text-xs text-[#5E4E3E]">Cold-extracted raw honey</p>
              </div>
              <div>
                <Award className="w-5 h-5 text-[#C79A67] mb-1.5" />
                <p className="text-sm font-medium text-[#2A2118]">Single Origin</p>
                <p className="text-xs text-[#5E4E3E]">70% cacao &amp; whole nuts</p>
              </div>
              <div>
                <ShieldCheck className="w-5 h-5 text-[#C79A67] mb-1.5" />
                <p className="text-sm font-medium text-[#2A2118]">Small Batch</p>
                <p className="text-xs text-[#5E4E3E]">Sealed in glass &amp; brass</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="px-6 py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] transition-colors inline-flex items-center gap-2"
              >
                <span>Browse Boutique</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="px-6 py-3 rounded-lg border border-[#2A2118]/25 text-sm font-medium text-[#2A2118] hover:bg-[#F2E6D3] transition-colors"
              >
                Our Craft
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ThreeProductViewer
              modelType={active3DModel}
              productName={
                active3DModel === 'honey-jar'
                  ? 'HIVEN Pure Raw Acacia Honey'
                  : active3DModel === 'spread-jar'
                  ? 'Stone-Ground Hazelnut & Cocoa'
                  : 'Single-Origin Dark Chocolate'
              }
              allowModelSwitch
              onModelSelect={setActive3DModel}
              heightClass="h-[420px] sm:h-[490px]"
            />
          </div>
        </div>
      </section>

      {/* 3. Curated Collection: Featured / Best Sellers / New Arrivals */}
      <section className="py-16 sm:py-20 bg-[#F2E6D3]/60 border-y border-[#2A2118]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">
                Curated Provisions
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#2A2118] mt-1">
                From Apiary &amp; Chocolaterie
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#FAF4EC] rounded-lg border border-[#2A2118]/12 self-start md:self-auto">
              {(
                [
                  { id: 'featured', label: 'Featured' },
                  { id: 'bestSeller', label: 'Best Sellers' },
                  { id: 'newArrival', label: 'New Arrivals' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-[#2B1F14] text-[#FAF4EC]'
                      : 'text-[#5E4E3E] hover:text-[#2A2118]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {displayedProducts.map((prod) => (
              <ProductCard key={prod._id} product={prod} onQuickView={setQuickViewProduct} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-lg border border-[#2A2118]/25 text-sm font-medium text-[#2A2118] hover:bg-[#2B1F14] hover:text-[#FAF4EC] transition-colors"
            >
              <span>View Complete Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Categories Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Explore</p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#2A2118] mt-1">
              Shop by Category
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-medium text-[#8A5F33] hover:text-[#2A2118] whitespace-nowrap">
            All 8 Categories →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              data-cursor="tilt"
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const el = e.currentTarget;
                const rect = el.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                el.style.transform = `perspective(900px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-3px)`;
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.transform = '';
              }}
              className="cursor-tilt-card group relative rounded-xl overflow-hidden aspect-[4/3] bg-[#2B1F14] border border-[#2A2118]/12"
            >
              <img
                src={cat.image}
                alt={cat.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B1F14]/90 via-[#2B1F14]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="font-serif-display text-base sm:text-lg text-[#FAF4EC] font-medium leading-snug">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-[#EDE3D4]/80 mt-0.5 line-clamp-1">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Brand Story Honeycomb Banner */}
      <section className="bg-[#2B1F14] text-[#FAF4EC] honeycomb-bg py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C79A67]">The HIVEN Philosophy</p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-normal leading-tight text-balance">
              Born from wildflower meadows and slow-conched cacao.
            </h2>
            <p className="text-[#EDE3D4]/85 text-base leading-relaxed">
              We refuse ultra-processed fillers, refined syrups, and heat pasteurization. Whether you open a jar of HIVEN raw acacia honey or spoon into our stone-ground hazelnut spread, you taste unhurried provenance.
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C79A67] text-[#2A2118] text-sm font-semibold hover:bg-[#d6aa79] transition-colors"
            >
              <span>Read Our Story</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src="/src/assets/images/hero_honey_jar_studio.jpg"
              alt="HIVEN Signature Hero Honey Jar"
              referrerPolicy="no-referrer"
              className="cursor-tilt-card rounded-xl aspect-[4/3] object-cover border border-[#C79A67]/25 hover:-translate-y-1"
            />
            <img
              src="/src/assets/images/product_hazelnut_spread_1796375800573.jpg"
              alt="HIVEN Hazelnut & Cocoa Nutella Spread"
              referrerPolicy="no-referrer"
              className="cursor-tilt-card rounded-xl aspect-[4/3] object-cover border border-[#C79A67]/25 mt-6 hover:-translate-y-1"
            />
          </div>
        </div>
      </section>

      {/* 6. Customer Reviews */}
      <section id="reviews" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Tasting Notes</p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#2A2118] mt-1">
            Loved by Discerning Tables
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((rev, idx) => (
            <motion.div
              key={rev._id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="p-6 rounded-xl bg-[#F2E6D3]/65 border border-[#2A2118]/10 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-1 text-[#C79A67] mb-3">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                {rev.title && (
                  <h3 className="font-serif-display text-base font-medium text-[#2A2118] mb-1.5">
                    {rev.title}
                  </h3>
                )}
                <p className="text-sm text-[#4A3D30] leading-relaxed">“{rev.comment}”</p>
              </div>
              <div className="pt-3 border-t border-[#2A2118]/8 text-xs text-[#5E4E3E] flex items-center justify-between">
                <span className="font-medium text-[#2A2118]">{rev.userName}</span>
                {rev.verifiedPurchase && <span>Verified Buyer</span>}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 7. Newsletter Strip */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#F2E6D3] border-t border-[#2A2118]/10">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Private Harvest List</p>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-normal text-[#2A2118]">
            Receive early access to small-batch honey &amp; seasonal truffles.
          </h2>
          <form onSubmit={handleNewsletter} className="mt-4 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 px-4 py-3 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/20 text-sm text-[#2A2118] focus:outline-none focus:border-[#C79A67]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-6 py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {subscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
