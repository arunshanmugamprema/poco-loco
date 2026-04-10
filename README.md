# ThreadHaus — Production eCommerce

A full-stack, production-grade t-shirt eCommerce platform built with Next.js 14, Prisma, Stripe, Razorpay, and Supabase.

---

## Stack

| Layer       | Technology                                      |
|-------------|------------------------------------------------|
| Framework   | Next.js 14 (App Router, SSR/ISR)               |
| Styling     | Tailwind CSS + custom design tokens            |
| Animation   | Framer Motion                                  |
| Database    | PostgreSQL via Prisma ORM                      |
| Auth        | NextAuth.js (JWT, credentials)                 |
| Payments    | Stripe (global) + Razorpay (India/UPI)         |
| Email       | Resend                                         |
| State       | Zustand (cart, wishlist, currency, UI)         |
| Forms       | React Hook Form + Zod                          |
| Hosting     | Vercel (recommended)                           |
| DB Host     | Supabase / Neon / AWS RDS                      |

---

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/yourname/threadhaus
cd threadhaus
npm install
```

### 2. Set up the database

```bash
# Option A: Supabase (recommended)
# 1. Create project at supabase.com
# 2. Copy the connection string from Settings → Database → Connection Pooling

# Option B: Neon
# 1. Create project at neon.tech
# 2. Copy the connection string
```

### 3. Configure environment variables

```bash
cp .env.local .env.local.filled
# Edit .env.local with your keys (see section below)
```

### 4. Push schema and seed

```bash
npm run db:push     # Creates all tables
npm run db:seed     # Adds 6 products + sample coupons + admin user
```

### 5. Run the dev server

```bash
npm run dev
# Open http://localhost:3000
```

### 6. Stripe webhook (local development)

```bash
# Install Stripe CLI: brew install stripe/stripe-cli/stripe
stripe login
stripe listen --forward-to localhost:3000/api/payments/stripe/webhook
# Copy the whsec_... secret to STRIPE_WEBHOOK_SECRET in .env.local
```

---

## Environment Variables

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="run: openssl rand -base64 32"

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="..."

# Resend
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="orders@yourdomain.com"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="ThreadHaus"
```

---

## Project Structure

```
src/
├── app/
│   ├── (store)/              # Customer-facing storefront
│   │   ├── page.tsx          # Homepage (ISR)
│   │   ├── products/         # Listing + detail pages (SSR)
│   │   ├── cart/             # Cart page
│   │   ├── checkout/         # Multi-step checkout
│   │   ├── account/          # Orders, addresses, profile
│   │   └── wishlist/         # Saved products
│   ├── (auth)/               # Login + Signup
│   ├── (admin)/              # Admin panel
│   │   ├── dashboard/        # Stats + low stock
│   │   ├── products/         # CRUD for products
│   │   ├── orders/           # Order management + shipping
│   │   └── analytics/        # Revenue charts
│   └── api/
│       ├── auth/             # NextAuth + signup
│       ├── products/         # Public product API
│       ├── orders/           # Order creation
│       ├── reviews/          # Review submission
│       ├── coupons/          # Coupon validation
│       ├── recommendations/  # AI-style recommendations
│       ├── payments/
│       │   ├── stripe/       # Webhook handler
│       │   └── razorpay/     # Payment verification
│       └── admin/            # Protected admin APIs
├── components/
│   ├── layout/               # Navbar, Footer, SearchModal, CartDrawer
│   ├── home/                 # Hero, CategoryGrid, SocialProof, Newsletter
│   ├── product/              # ProductCard, Gallery, Info, Reviews, Related
│   ├── cart/                 # CartDrawer
│   ├── checkout/             # StripePaymentForm
│   ├── account/              # AccountTabs
│   └── admin/                # ProductForm, AnalyticsCharts
├── lib/
│   ├── db/prisma.ts          # Prisma singleton
│   ├── auth/options.ts       # NextAuth config
│   ├── payments/             # Stripe + Razorpay helpers
│   ├── email/                # Resend email templates
│   └── utils/                # Currency, formatting, helpers
├── store/                    # Zustand stores (cart, wishlist, currency, UI)
├── hooks/                    # useDebounce
└── types/                    # TypeScript interfaces
prisma/
├── schema.prisma             # Full database schema
└── seed.ts                   # Sample data
```

---

## Payment Flow

```
Customer → Cart → Checkout → POST /api/orders
                             ├── Creates DB order (PENDING)
                             ├── Creates Stripe PaymentIntent OR Razorpay Order
                             └── Returns clientSecret / razorpayOrderId

Stripe Elements → confirmPayment() → Stripe webhook
                                     └── payment_intent.succeeded
                                         ├── Updates order → PAID
                                         └── Sends confirmation email

Razorpay → handler() → POST /api/payments/razorpay/verify
                        ├── Verifies HMAC signature
                        ├── Updates order → PAID
                        └── Sends confirmation email
```

---

## Admin Access

After seeding:
- URL: `http://localhost:3000/admin`
- Email: `admin@threadhaus.com`
- Password: `admin123`

---

## Demo Customer

- Email: `demo@threadhaus.com`
- Password: `customer123`

---

## Coupon Codes (seeded)

| Code       | Type       | Value | Min Order |
|------------|------------|-------|-----------|
| WELCOME10  | 10% off    | 10%   | $40       |
| FLAT20     | $20 off    | $20   | $80       |
| INDIA15    | 15% off    | 15%   | ₹1500     |

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add DATABASE_URL
vercel env add NEXTAUTH_SECRET
# ... (all vars from .env.local)

# Add Stripe webhook in production
# Stripe Dashboard → Developers → Webhooks → Add endpoint
# URL: https://yourdomain.vercel.app/api/payments/stripe/webhook
# Events: payment_intent.succeeded, payment_intent.payment_failed, charge.refunded
```

---

## Test Cards

| Scenario          | Card Number         |
|-------------------|---------------------|
| Success           | 4242 4242 4242 4242 |
| Declined          | 4000 0000 0000 0002 |
| Requires auth     | 4000 0025 0000 3155 |
| India (Razorpay)  | Use test mode UPI   |

Use any future expiry, any 3-digit CVV, any ZIP.

---

## Extending

### Add Google OAuth
1. Create OAuth app at console.google.com
2. Add `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` to `.env.local`
3. Add `GoogleProvider` in `src/lib/auth/options.ts`

### Connect Printful (Print-on-demand)
Add `PRINTFUL_API_KEY` and call their order API from the Stripe webhook
after `payment_intent.succeeded`.

### Add SMS notifications (Twilio)
Install `twilio`, add credentials to `.env.local`, call from the
`sendOrderShipped` function in `src/lib/email/index.ts`.

### Scale the database
Migrate from Supabase free tier to Neon or AWS RDS as traffic grows.
No code changes required — just update `DATABASE_URL`.
