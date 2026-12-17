# Zameel | زميل — Setup & Maintenance Guide

## 1. Prerequisites
- Node.js 20+ (tested on Node v24.18.0) and npm
- A Supabase project (PostgreSQL + Auth + Storage)
- A Vercel account (optional, for production deployment)

## 2. Database Setup (Supabase)
1. Create a new Supabase project.
2. Open the **SQL Editor** (or use `supabase db push` with the Supabase CLI) and execute the migrations in exact order:
   - `supabase/migrations/202612170001_initial_schema.sql`
   - `supabase/migrations/202612170002_rls_and_storage.sql`
   - `supabase/migrations/202612170003_rpc_functions.sql`
3. Run `supabase/seed.sql` to populate Egyptian universities, faculties, 16+ shop & rental categories, brands, products, platform equipment, coupons, policies, FAQs, and configurable `site_settings`.
4. In Supabase Dashboard → **Authentication → URL Configuration**:
   - Set **Site URL** to your domain (`http://localhost:3000` for dev).
   - Add Redirect URL: `http://localhost:3000/auth/callback` and `https://your-domain/auth/callback`.

## 3. Promoting the First Admin User
1. Register a user account on `/register` (and verify email).
2. In Supabase SQL Editor, promote that account:
   ```sql
   UPDATE public.profiles
   SET role = 'admin', verification_status = 'verified'
   WHERE email = 'admin@zameel.edu.eg';
   ```
3. Only users with `role IN ('admin', 'moderator')` and `account_status = 'active'` can access `/admin` and `/api/admin/*`.

## 4. Running Locally
```bash
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

## 5. Verification Commands
```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## 6. Architecture Overview
- **Monetary Precision**: All prices, deposits, fees, and totals are stored as integer piasters (`1 EGP = 100 piasters`).
- **Server-Side Authority**: Checkout (`create_order_from_cart`) and rental booking (`create_rental_booking`) execute inside PostgreSQL `SECURITY DEFINER` RPCs that lock inventory/equipment rows and calculate totals exclusively on the server.
- **Double-Booking Prevention**: `rental_bookings` enforces `EXCLUDE USING gist (equipment_id WITH =, daterange(start_date, end_date, '[]') WITH &&)` for active/confirmed/approved bookings.
- **Student Privacy**: `profiles.student_id` and `verification-docs` storage objects are protected by RLS and never exposed on public equipment/marketplace views.
