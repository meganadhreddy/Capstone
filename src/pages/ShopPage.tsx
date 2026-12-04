import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest } from '../services/api.ts';
import { Category, Product } from '../types/index.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import { QuickViewModal } from '../components/QuickViewModal.tsx';

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'popular';
  const maxPrice = searchParams.get('maxPrice') || '3000';
  const page = Number(searchParams.get('page') || '1');

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/categories')
      .then((d) => setCategories(d.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'all') params.set('category', category);
    if (sort) params.set('sort', sort);
    if (maxPrice) params.set('maxPrice', maxPrice);
    params.set('page', String(page));
    params.set('limit', '9');

    apiRequest<{ products: Product[]; total: number; totalPages: number }>(`/products?${params.toString()}`)
      .then((d) => {
        setProducts(d.products);
        setTotal(d.total);
        setTotalPages(d.totalPages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, category, sort, maxPrice, page]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  };

  return (
    <div className="bg-[#FAF4EC] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="pb-8 border-b border-[#2A2118]/12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">The Boutique</p>
            <h1 className="font-serif-display text-3xl sm:text-5xl font-normal text-[#2A2118] mt-1">
              Honey, Spreads &amp; Chocolates
            </h1>
            <p className="text-sm text-[#5E4E3E] mt-2 tabular-nums">
              Showing {products.length} of {total} curated provisions
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-80">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5E4E3E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search products or ingredients..."
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F2E6D3]/60 border border-[#2A2118]/15 text-sm text-[#2A2118] focus:outline-none focus:border-[#C79A67]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-xs font-medium hover:bg-[#3d2d1d] cursor-pointer"
            >
              Find
            </button>
          </form>
        </div>

        {/* Category Filter Tabs */}
        <div className="py-6 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => updateParam('category', 'all')}
            className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              category === 'all'
                ? 'bg-[#2B1F14] text-[#FAF4EC]'
                : 'bg-[#F2E6D3]/70 text-[#2A2118] hover:bg-[#F2E6D3]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                category === cat.slug
                  ? 'bg-[#2B1F14] text-[#FAF4EC]'
                  : 'bg-[#F2E6D3]/70 text-[#2A2118] hover:bg-[#F2E6D3]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Price & Sort Controls */}
        <div className="mb-8 p-4 rounded-xl bg-[#F2E6D3]/50 border border-[#2A2118]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#2A2118]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#8A5F33]" />
              Max Price: <span className="tabular-nums font-semibold">₹{maxPrice}</span>
            </span>
            <input
              type="range"
              min={400}
              max={3000}
              step={50}
              value={Number(maxPrice)}
              onChange={(e) => updateParam('maxPrice', e.target.value)}
              className="w-40 accent-[#C79A67] cursor-pointer"
            />
            {(search || category !== 'all' || maxPrice !== '3000') && (
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="text-xs text-[#8A5F33] hover:text-[#2A2118] underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs text-[#5E4E3E]">
              Sort by:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-xs font-medium text-[#2A2118] focus:outline-none cursor-pointer"
            >
              <option value="popular">Popularity</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-96 rounded-xl bg-[#F2E6D3]/60 animate-pulse border border-[#2A2118]/8" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center bg-[#F2E6D3]/40 rounded-2xl border border-[#2A2118]/10">
            <h3 className="font-serif-display text-2xl text-[#2A2118]">No provisions match your filters</h3>
            <p className="text-sm text-[#5E4E3E] mt-2">Try widening your price limit or clearing your search query.</p>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="mt-5 px-6 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {products.map((prod) => (
              <ProductCard key={prod._id} product={prod} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateParam('page', String(page - 1))}
              className="p-2 rounded-lg border border-[#2A2118]/20 disabled:opacity-35 hover:bg-[#F2E6D3] cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => updateParam('page', String(i + 1))}
                className={`w-9 h-9 rounded-lg text-xs font-medium tabular-nums cursor-pointer ${
                  page === i + 1
                    ? 'bg-[#2B1F14] text-[#FAF4EC]'
                    : 'border border-[#2A2118]/15 text-[#2A2118] hover:bg-[#F2E6D3]'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => updateParam('page', String(page + 1))}
              className="p-2 rounded-lg border border-[#2A2118]/20 disabled:opacity-35 hover:bg-[#F2E6D3] cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
