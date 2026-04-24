# ⛳ Fairway for Good

> **Golf · Charity · Rewards** — A subscription platform combining Stableford score tracking, monthly prize draws, and direct charity giving.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router, TypeScript) |
| Database | Supabase (PostgreSQL + Auth + Storage) |
| Payments | Stripe (Subscriptions + Billing Portal + Webhooks) |
| Email | Resend |
| Styling | Tailwind CSS |
| Hosting | Vercel |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Homepage
│   ├── login/page.tsx              # Login
│   ├── signup/page.tsx             # Signup + plan/charity selection
│   ├── charities/page.tsx          # Public charity directory
│   ├── how-it-works/page.tsx       # Platform guide + FAQ
│   ├── auth/callback/route.ts      # Supabase auth callback
│   ├── user/                       # User dashboard (protected)
│   │   ├── layout.tsx
│   │   ├── page.tsx                # Overview
│   │   ├── scores/page.tsx         # Score management
│   │   ├── draws/page.tsx          # Draw history
│   │   ├── charity/page.tsx        # Charity management
│   │   ├── subscription/page.tsx   # Subscription management
│   │   └── winners/page.tsx        # Winnings + proof upload
│   ├── admin/                      # Admin dashboard (protected)
│   │   ├── layout.tsx
│   │   ├── page.tsx                # Overview
│   │   ├── users/page.tsx          # User management
│   │   ├── draws/page.tsx          # Draw engine
│   │   ├── winners/page.tsx        # Winner verification
│   │   ├── charities/page.tsx      # Charity management
│   │   └── reports/page.tsx        # Analytics
│   └── api/
│       ├── auth/route.ts           # Auth actions
│       ├── scores/route.ts         # Score CRUD
│       ├── scores/[id]/route.ts    # Score edit/delete
│       ├── draws/route.ts          # Public draws
│       ├── charities/route.ts      # Public charities
│       ├── charities/donate/route.ts # One-time donations
│       ├── subscriptions/checkout/route.ts
│       ├── subscriptions/portal/route.ts
│       ├── subscriptions/charity/route.ts
│       ├── winners/proof/route.ts  # Proof upload
│       ├── admin/draws/route.ts
│       ├── admin/draws/simulate/route.ts
│       ├── admin/draws/publish/route.ts
│       ├── admin/users/route.ts
│       ├── admin/winners/route.ts
│       ├── admin/charities/route.ts
│       ├── admin/reports/route.ts
│       └── webhook/route.ts        # Stripe webhook
├── components/
│   ├── ui/index.tsx                # Button, Card, Badge, Modal, Toast, etc.
│   ├── public/
│   │   ├── Navbar.tsx
│   │   └── HomepageClient.tsx
│   └── dashboard/
│       └── Sidebar.tsx
├── lib/
│   ├── supabase/client.ts          # Browser Supabase client
│   ├── supabase/server.ts          # Server Supabase client + admin
│   ├── stripe.ts                   # Stripe helpers
│   ├── email.ts                    # Resend email templates
│   ├── draw-engine.ts              # Draw logic (random + algorithmic)
│   └── auth.ts                     # Auth helpers + guards
├── middleware.ts                   # Route protection
├── styles/globals.css
└── types/index.ts                  # All TypeScript types
supabase/
└── migrations/
    └── 001_initial_schema.sql      # Full DB schema + RLS + seed data
```

---

## 🛠️ Deployment Guide

### Step 1 — Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/fairway-for-good.git
cd fairway-for-good
npm install
```

---

### Step 2 — Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a **new project** (do not use an existing one)
2. Note your **Project URL** and **API keys** (Settings → API)
3. Go to **SQL Editor** and run the full contents of `supabase/migrations/001_initial_schema.sql`
4. Go to **Storage** → Create a new bucket called `winner-proofs` (set to public)
5. In **Authentication → Email Templates**, update the confirmation URL to your Vercel domain

---

### Step 3 — Stripe Setup

1. Go to [stripe.com](https://stripe.com) and create a **new account** (do not use an existing one)
2. Create two **Products** in the Stripe Dashboard:
   - **Fairway Monthly** → Recurring price: £9.99/month → Copy the Price ID
   - **Fairway Yearly** → Recurring price: £89.99/year → Copy the Price ID
3. Enable **Customer Portal** (Billing → Customer portal → Activate)
4. Set up a **Webhook** pointing to `https://YOUR_DOMAIN.vercel.app/api/webhook`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
5. Copy the **Webhook Signing Secret**

---

### Step 4 — Resend Setup

1. Go to [resend.com](https://resend.com) and create an account
2. Add and verify your sending domain
3. Create an API key and copy it

---

### Step 5 — Environment Variables

Copy `.env.local.example` to `.env.local` and fill in all values:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_...
STRIPE_YEARLY_PRICE_ID=price_...

RESEND_API_KEY=re_...
EMAIL_FROM=noreply@yourdomain.com

NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

---

### Step 6 — Deploy to Vercel

1. Push your project to a **new GitHub repository**
2. Go to [vercel.com](https://vercel.com) → Create a **new account** (do not use an existing one)
3. Import the GitHub repo
4. Add all environment variables in Vercel dashboard (Settings → Environment Variables)
5. Deploy

---

### Step 7 — Create Admin User

After your first signup, set a user as admin directly in Supabase:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin@email.com';
```

---

## ✅ Feature Checklist

| Feature | Status |
|---|---|
| User signup & login | ✅ |
| Subscription flow (monthly + yearly via Stripe) | ✅ |
| Score entry — 5-score rolling logic | ✅ |
| One score per date validation | ✅ |
| Score range validation (1–45 Stableford) | ✅ |
| Draw system — random + algorithmic | ✅ |
| Draw simulation + pre-analysis mode | ✅ |
| Draw publish + email notifications | ✅ |
| Jackpot rollover | ✅ |
| Prize pool auto-calculation (40/35/25%) | ✅ |
| Charity selection at signup | ✅ |
| Charity contribution (10–50%) | ✅ |
| One-time donations | ✅ |
| Winner verification flow | ✅ |
| Proof upload (Supabase Storage) | ✅ |
| Payout tracking (Pending → Paid) | ✅ |
| User Dashboard — all modules | ✅ |
| Admin Dashboard — full control | ✅ |
| Stripe webhook handling | ✅ |
| Email notifications (welcome, draw results, winner approval, cancellation) | ✅ |
| Row Level Security (RLS) | ✅ |
| Mobile-first responsive design | ✅ |
| JWT auth via Supabase | ✅ |
| Charity directory with events | ✅ |
| Admin reports & analytics | ✅ |

---

## 🔑 Test Credentials (local dev only)

After running the SQL migration and creating a user:

```
Admin: Set role = 'admin' via SQL (see Step 7)
User: Sign up normally via /signup
Stripe test card: 4242 4242 4242 4242 (any expiry/CVC)
```

---

## 📧 Email Templates Included

- **Welcome email** — sent on successful subscription
- **Draw results** — sent to all subscribers after draw is published
- **Winner verification** — sent on approval
- **Subscription cancelled** — sent on cancellation

---

## 📄 License

Proprietary — Digital Heroes / Fairway for Good Ltd.
