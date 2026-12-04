import React from 'react';
import { Link } from 'react-router-dom';

const PolicyShell: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="bg-[#FAF4EC] py-16 px-4 sm:px-6 lg:px-8">
    <div className="max-w-3xl mx-auto">
      <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">{subtitle}</p>
      <h1 className="font-serif-display text-3xl sm:text-5xl font-normal text-[#2A2118] mt-1 pb-6 border-b border-[#2A2118]/12">
        {title}
      </h1>
      <div className="mt-8 space-y-8 text-sm sm:text-base text-[#4A3D30] leading-relaxed">{children}</div>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <PolicyShell title="Terms & Conditions" subtitle="House Policies">
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">1. General Terms</h2>
      <p>
        By accessing and placing orders through the HIVEN storefront, you agree to these Terms &amp; Conditions. We reserve the right to update these terms as our product offerings evolve.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">2. Account Registration</h2>
      <p>
        You are responsible for maintaining the confidentiality of your account credentials and providing accurate contact and delivery information.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">3. Product Information &amp; Pricing</h2>
      <p>
        All prices are displayed in Indian Rupees (INR). Seasonal variations in color and aroma are natural characteristics of raw, unfiltered honey. Third-party branded items such as Nutella are independently curated and retailed without implying brand affiliation.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">4. Payments, Shipping &amp; Cancellations</h2>
      <p>
        Orders may be paid via supported online payment gateways or Cash on Delivery where available. Orders may be cancelled prior to dispatch from your Account page or by contacting our concierge.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">5. Limitation of Liability &amp; Contact</h2>
      <p>
        Please review ingredient lists carefully for nut, dairy, or pollen sensitivities. For assistance, reach us at{' '}
        <Link to="/contact" className="text-[#8A5F33] underline">
          concierge@hiven.store
        </Link>.
      </p>
    </section>
  </PolicyShell>
);

export const PrivacyPage: React.FC = () => (
  <PolicyShell title="Privacy Policy" subtitle="Data Stewardship">
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">1. Personal Data Collection</h2>
      <p>
        We collect only the information required to fulfill your orders and maintain your account, including your name, email address, phone number, and delivery addresses.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">2. Payment Information Handling</h2>
      <p>
        HIVEN does not store card numbers, CVVs, or banking PINs on our servers. Online transactions are processed directly by our payment partner and verified via cryptographic signatures.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">3. Cookies &amp; Session Storage</h2>
      <p>
        We use secure HttpOnly session cookies to keep your account signed in across refreshes and local browser storage to preserve guest shopping bag items until checkout or login.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">4. Data Security &amp; Your Rights</h2>
      <p>
        Passwords are protected with salted bcrypt hashing. You may review, update, or request deletion of your personal details at any time via your account or our concierge.
      </p>
    </section>
  </PolicyShell>
);

export const ShippingReturnsPage: React.FC = () => (
  <PolicyShell title="Shipping & Return Policy" subtitle="Delivery & Care">
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">1. Delivery &amp; Shipping Charges</h2>
      <p>
        Orders are dispatched in cushioned, insulated packaging within 24–48 business hours. Orders of ₹999 or more qualify for complimentary shipping across India; orders below ₹999 carry a flat ₹79 shipping fee. Estimated delivery is 3–5 business days.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">2. Order Cancellation</h2>
      <p>
        Orders can be cancelled before they enter the packed/shipped stage. Once dispatched, cancellations are handled under our damaged-or-incorrect item guidelines.
      </p>
    </section>
    <section>
      <h2 className="font-serif-display text-xl text-[#2A2118] mb-2">3. Damaged Products &amp; Refunds</h2>
      <p>
        Because honey, spreads, and chocolates are perishable food items, opened jars cannot be returned for hygiene reasons. If a jar arrives broken, melted, or incorrect, please share photos with our concierge within 48 hours of delivery for a prompt replacement or full refund to your original payment method.
      </p>
    </section>
  </PolicyShell>
);
