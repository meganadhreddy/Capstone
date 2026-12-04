import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useCart } from '../context/CartContext.tsx';

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const { itemCount, wishlistIds, setDrawerOpen } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const navLinks = [
    { label: 'HOME', to: '/' },
    { label: 'SHOP', to: '/shop' },
    { label: 'CATEGORIES', to: '/shop?view=categories' },
    { label: 'ABOUT', to: '/about' },
    { label: 'REVIEWS', to: '/#reviews' },
    { label: 'CONTACT', to: '/contact' },
  ];

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to === '/#reviews') {
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(to);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF4EC]/95 border-b border-[#2A2118]/10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Brand */}
          <Link
            to="/"
            className="font-serif-display text-2xl tracking-[0.14em] text-[#2A2118] font-medium whitespace-nowrap shrink-0"
          >
            HIVEN
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-medium tracking-[0.12em] text-[#2A2118]">
            {navLinks.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.to)}
                className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#8A5F33] transition-colors group cursor-pointer"
              >
                <span>{item.label}</span>
                <span className="absolute left-0 right-0 bottom-0 h-[1px] bg-[#C79A67] scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
              </button>
            ))}
          </nav>

          {/* Right Icon Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 rounded-lg text-[#2A2118] hover:bg-[#F2E6D3] transition-colors cursor-pointer"
              aria-label="Search products"
            >
              <Search className="w-4.5 h-4.5" />
            </button>

            <Link
              to={user ? '/account' : '/signin'}
              className="p-2 rounded-lg text-[#2A2118] hover:bg-[#F2E6D3] transition-colors flex items-center gap-1.5"
              aria-label={user ? 'My Account' : 'Sign In'}
              title={user ? user.name : 'Sign In'}
            >
              <User className="w-4.5 h-4.5" />
              {user && (
                <span className="hidden xl:inline text-xs font-medium max-w-[90px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </Link>

            <Link
              to={user ? '/account?tab=wishlist' : '/shop'}
              className="relative p-2 rounded-lg text-[#2A2118] hover:bg-[#F2E6D3] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-4.5 h-4.5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C79A67] text-[#2A2118] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative p-2 rounded-lg text-[#2A2118] hover:bg-[#F2E6D3] transition-colors cursor-pointer"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#2B1F14] text-[#FAF4EC] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-[#2A2118] hover:bg-[#F2E6D3]"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Inline Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#2A2118]/10 bg-[#FAF4EC] px-4 py-3">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-2">
              <Search className="w-4 h-4 text-[#5E4E3E] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search raw acacia honey, hazelnut spread, 70% dark chocolate..."
                className="flex-1 bg-transparent text-sm text-[#2A2118] placeholder-[#5E4E3E]/70 focus:outline-none py-1.5"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-xs font-medium hover:bg-[#3d2d1d] whitespace-nowrap"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-[#5E4E3E] hover:text-[#2A2118]"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#2A2118]/10 bg-[#FAF4EC] px-6 py-4 flex flex-col gap-3">
            {navLinks.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.to)}
                className="text-left py-2 text-sm tracking-[0.12em] font-medium text-[#2A2118] border-b border-[#2A2118]/8 last:border-0"
              >
                {item.label}
              </button>
            ))}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-2 text-sm tracking-[0.12em] font-medium text-[#8A5F33]"
              >
                ADMIN PORTAL
              </Link>
            )}
          </div>
        )}
      </header>
    </>
  );
};
