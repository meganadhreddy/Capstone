import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { apiRequest } from '../services/api.ts';
import { useToast } from '../context/ToastContext.tsx';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      showToast(res.message);
      setEmail('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#2B1F14] text-[#F6EEE2] border-t border-[#C79A67]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand + Newsletter */}
          <div className="md:col-span-5 space-y-5">
            <Link to="/" className="font-serif-display text-3xl tracking-[0.16em] text-[#FAF4EC] inline-block">
              HIVEN
            </Link>
            <p className="text-sm text-[#EDE3D4]/80 leading-relaxed max-w-sm">
              Raw wildflower nectars, stone-ground hazelnut spreads, and single-origin chocolates—crafted for tables that cherish purity.
            </p>
            <form onSubmit={handleSubscribe} className="pt-2 max-w-sm">
              <label htmlFor="footer-newsletter" className="block text-xs tracking-[0.14em] uppercase text-[#C79A67] mb-2">
                Seasonal Harvest Dispatches
              </label>
              <div className="flex items-center border border-[#C79A67]/40 rounded-lg overflow-hidden bg-[#22180F]">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-[#FAF4EC] placeholder-[#EDE3D4]/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2.5 bg-[#C79A67] text-[#2A2118] text-xs font-semibold hover:bg-[#d5aa79] transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  <span>{submitting ? 'Joining...' : 'Join'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs tracking-[0.14em] uppercase text-[#C79A67] font-medium">Boutique</h4>
            <ul className="space-y-2.5 text-sm text-[#EDE3D4]/85">
              <li><Link to="/shop" className="hover:text-[#C79A67] transition-colors">All Products</Link></li>
              <li><Link to="/shop?category=pure-honey" className="hover:text-[#C79A67] transition-colors">Pure Honey</Link></li>
              <li><Link to="/shop?category=nutella-chocolate-spreads" className="hover:text-[#C79A67] transition-colors">Spreads &amp; Nutella</Link></li>
              <li><Link to="/shop?category=dark-chocolates" className="hover:text-[#C79A67] transition-colors">Dark Chocolates</Link></li>
              <li><Link to="/shop?category=premium-gift-boxes" className="hover:text-[#C79A67] transition-colors">Gift Boxes</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs tracking-[0.14em] uppercase text-[#C79A67] font-medium">House of HIVEN</h4>
            <ul className="space-y-2.5 text-sm text-[#EDE3D4]/85">
              <li><Link to="/about" className="hover:text-[#C79A67] transition-colors">Our Story</Link></li>
              <li><Link to="/contact" className="hover:text-[#C79A67] transition-colors">Contact Us</Link></li>
              <li><Link to="/account" className="hover:text-[#C79A67] transition-colors">My Account</Link></li>
              <li><Link to="/cart" className="hover:text-[#C79A67] transition-colors">Shopping Bag</Link></li>
              <li><Link to="/admin" className="hover:text-[#C79A67] transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs tracking-[0.14em] uppercase text-[#C79A67] font-medium">Policies &amp; Care</h4>
            <ul className="space-y-2.5 text-sm text-[#EDE3D4]/85">
              <li><Link to="/terms" className="hover:text-[#C79A67] transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-[#C79A67] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/shipping-returns" className="hover:text-[#C79A67] transition-colors">Shipping &amp; Return Policy</Link></li>
            </ul>
            <div className="pt-3 text-xs text-[#EDE3D4]/65 space-y-1">
              <p>Concierge: concierge@hiven.store</p>
              <p>Atelier: Bengaluru · Mumbai · New Delhi</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FAF4EC]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EDE3D4]/60">
          <p>&copy; {new Date().getFullYear()} HIVEN Artisanal Provisions. All rights reserved.</p>
          <p>Prices displayed in INR (₹) · Curated brand products independently retailed.</p>
        </div>
      </div>
    </footer>
  );
};
