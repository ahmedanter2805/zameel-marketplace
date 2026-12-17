# Zameel | زميل

**Share More. Spend Less. Build Together.**  
*منصتك الجامعية لشراء مستلزمات المشاريع، وتأجير المعدات والأدوات، ومشاركة الأجهزة بين الطلاب.*

Zameel is a bilingual (Arabic RTL / English LTR) university e-commerce store and equipment rental marketplace built with **Next.js 16 (App Router), TypeScript, Tailwind CSS, and Supabase**.

## Key Capabilities
- **Bilingual Storefront (AR RTL / EN LTR)**: Persistent cookie-based locale switching updating layout direction (`dir="rtl"` / `dir="ltr"`), Cairo & Inter typography, navigation, catalog, forms, and policies.
- **E-Commerce Store**: Dynamic categories & subcategories, search, brand/price/stock filters, grid/list views, quick view modal, product variants, technical specs, reviews, wishlist, and persistent cart.
- **Equipment Rental System**: Platform-owned and verified student-owned equipment, availability calendar, inclusive day & deposit calculator, server-side pricing RPC, and PostgreSQL GIST exclusion constraint preventing double bookings.
- **Student-to-Student Marketplace**: Students submit equipment listings with photo uploads (`listing-images` bucket) into an admin review queue (`pending_review`). Only approved listings become public.
- **User & Admin Dashboards**: 12-section student dashboard + role-guarded Admin Control Center with audit logs, order CSV export, student verification, and CMS settings.

See [SETUP.md](./SETUP.md), [ENV.md](./ENV.md), and [TESTING_REPORT.md](./TESTING_REPORT.md).
