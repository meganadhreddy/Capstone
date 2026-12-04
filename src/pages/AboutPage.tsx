import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-[#FAF4EC] text-[#2A2118]">
      <section className="bg-[#2B1F14] text-[#FAF4EC] honeycomb-bg py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <p className="text-xs uppercase tracking-[0.22em] text-[#C79A67]">Our Provenance</p>
          <h1 className="font-serif-display text-4xl sm:text-6xl font-normal leading-tight text-balance">
            From wildflower apiaries and stone cacao melangers.
          </h1>
          <p className="text-base sm:text-lg text-[#EDE3D4]/85 leading-relaxed max-w-2xl mx-auto">
            HIVEN began with a simple reverence for raw, unheated honey—preserving every floral enzyme, pollen grain, and golden drop straight from the comb.
          </p>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-5">
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#2A2118]">
            Pure Nectar Meets Artisanal Cacao
          </h2>
          <p className="text-base text-[#4A3D30] leading-relaxed">
            Every batch of HIVEN honey is harvested seasonally in small lots and cold-spun so the delicate aroma of wild acacia, Kashmir lavender, and woodland flora stays intact.
          </p>
          <p className="text-base text-[#4A3D30] leading-relaxed">
            Extending our apothecary craft into fine confections, our chocolatiers pair raw wildflower honey with single-origin 70% Madagascar cacao, slow-roasted hazelnuts, and hand-selected almonds and cashews.
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d]"
            >
              <span>Explore the Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <img
            src="/src/assets/images/product_raw_honey_jar_1796375799574.jpg"
            alt="Raw Acacia Honey"
            referrerPolicy="no-referrer"
            className="rounded-xl aspect-[4/3] object-cover border border-[#2A2118]/12"
          />
          <img
            src="/src/assets/images/product_dark_chocolate_1796375801944.jpg"
            alt="70% Dark Chocolate"
            referrerPolicy="no-referrer"
            className="rounded-xl aspect-[4/3] object-cover border border-[#2A2118]/12 mt-6"
          />
        </div>
      </section>

      <section className="py-16 bg-[#F2E6D3] border-y border-[#2A2118]/10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <span className="font-serif-display text-2xl text-[#8A5F33]">01.</span>
            <h3 className="font-serif-display text-xl text-[#2A2118]">Unfiltered &amp; Unheated</h3>
            <p className="text-sm text-[#4A3D30] leading-relaxed">
              Never heated above hive temperature, safeguarding natural diastase enzymes and pollen nutrition.
            </p>
          </div>
          <div className="space-y-2">
            <span className="font-serif-display text-2xl text-[#8A5F33]">02.</span>
            <h3 className="font-serif-display text-xl text-[#2A2118]">Stone-Ground Precision</h3>
            <p className="text-sm text-[#4A3D30] leading-relaxed">
              Our hazelnut cacao spreads and dark chocolates are conched in small granite batches without palm oil.
            </p>
          </div>
          <div className="space-y-2">
            <span className="font-serif-display text-2xl text-[#8A5F33]">03.</span>
            <h3 className="font-serif-display text-xl text-[#2A2118]">Heirloom Packaging</h3>
            <p className="text-sm text-[#4A3D30] leading-relaxed">
              Apothecary glass, brushed brass lids, and rigid keepsake hampers designed to delight at every unboxing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
