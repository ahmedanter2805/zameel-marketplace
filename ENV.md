# Zameel | زميل — Environment Variables Documentation

Copy `.env.example` to `.env.local` for local development, and configure the same variables in Vercel Project Settings → Environment Variables before deploying.

## Required Variables

| Variable | Visibility | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (Client + Server) | Your Supabase project API URL (`https://<ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (Client + Server) | Your Supabase project `anon` public key. Protected by Row Level Security (RLS). |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only (Secret)** | Supabase `service_role` key used strictly in server-side route handlers (`src/lib/supabase/admin.ts`). **Never** prefix with `NEXT_PUBLIC_` or expose to the browser. |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL (e.g. `http://localhost:3000` locally, `https://zameel.edu.eg` in production) used for sitemap, robots, and auth callbacks. |

## Optional / Pending Integration Variables

| Variable | Status | Description |
| --- | --- | --- |
| `PAYMOB_API_KEY` | Pending Integration | Paymob API key for Egyptian online card/wallet payments. Do not enable online payment in `site_settings` until configured and verified. |
| `PAYMOB_HMAC_SECRET` | Pending Integration | Paymob webhook HMAC verification secret. |
| `FAWRY_MERCHANT_CODE` | Pending Integration | FawryPay merchant code if enabled. |
| `WHATSAPP_SUPPORT_NUMBER` | Optional | Support WhatsApp number displayed on Contact page. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Optional | Custom SMTP relay if overriding Supabase Auth built-in emails. |
