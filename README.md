# HIVEN — Luxury 3D Honey & Chocolate E-Commerce Platform

Full-stack e-commerce platform preserving the signature **HIVEN** visual identity (`#FAF4EC`, `#F2E6D3`, `#C79A67`, `#2A2118`, `#2B1F14`, `Playfair Display`, `Outfit`) and original 4-stage cinematic honey jar showcase, extended with interactive Three.js 3D product viewers, complete shopping workflows, MongoDB Atlas Mongoose models, and an Admin Dashboard.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (see `.env.example`):
   - `MONGODB_URI`: Optional MongoDB Atlas connection string. If omitted, the server automatically runs using a persistent local JSON store at `data/hiven-db.json` seeded with 8 categories, 12 products, 3 coupons (`HIVEN10`, `HONEY15`, `WELCOME200`), and sample reviews.
   - `JWT_SECRET`: Secret for signing session tokens (defaults to secure ephemeral random bytes if unset).
3. Run development server (Express API + Vite on port 3000):
   ```bash
   npm run dev
   ```
4. Build & run in production:
   ```bash
   npm run build
   npm start
   ```
   <img width="1866" height="951" alt="Screenshot 2026-12-06 223302" src="https://github.com/user-attachments/assets/39ba0f10-665f-4cb4-ae2c-d30dcca77b85" />

   <img width="1890" height="967" alt="Screenshot 2026-12-06 223323" src="https://github.com/user-attachments/assets/5661034b-7aca-40e9-92e1-8f06668ef32b" />

   <img width="1885" height="967" alt="Screenshot 2026-12-06 223354" src="https://github.com/user-attachments/assets/1f263112-11c7-4523-afd6-ffe35071e879" />




## Admin Portal First-Run Setup
Navigate to `/admin`. If no administrator account exists yet, an inline **Claim Primary Administrator** form lets you create the store owner account securely (hashed with bcryptjs) and locks once claimed.

## REST API Overview
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/password`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/auth/admin-status`, `POST /api/auth/claim-admin`
- **Catalog**: `GET /api/products`, `GET /api/products/:id`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`, `GET /api/categories`, `POST /api/categories`, `DELETE /api/categories/:id`
- **Commerce**: `GET/POST/PUT/DELETE /api/cart`, `POST /api/cart/merge`, `GET/POST/DELETE /api/wishlist`, `GET/POST/PUT/DELETE /api/addresses`, `POST /api/coupons/validate`, `POST/GET /api/orders`
- **Engagement & Admin**: `GET/POST /api/reviews`, `POST /api/contact`, `POST /api/newsletter`, `GET /api/admin/overview`, `PUT /api/admin/orders/:id/status`, `POST /api/admin/upload`
