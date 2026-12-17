-- Zameel | زميل — Row Level Security Policies, Triggers & Storage Configuration

-- Attach profile auto-creation trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS on every public table
ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rental_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

-- Public reference tables (read active only; admin manage all)
CREATE POLICY "Public read active universities" ON public.universities
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage universities" ON public.universities
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read active faculties" ON public.faculties
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage faculties" ON public.faculties
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read active categories" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage categories" ON public.categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read active brands" ON public.brands
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage brands" ON public.brands
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Profiles: strict privacy — never expose student_id, email, phone publicly
CREATE POLICY "Users read own profile or admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users update own safe profile fields" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
    AND account_status = (SELECT account_status FROM public.profiles WHERE id = auth.uid())
    AND verification_status = (SELECT verification_status FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "Admin manage all profiles" ON public.profiles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Products, variants, inventory, images
CREATE POLICY "Public read active products" ON public.products
  FOR SELECT USING ((is_active = TRUE AND is_archived = FALSE) OR public.is_admin());
CREATE POLICY "Admin manage products" ON public.products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read active variants" ON public.product_variants
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage variants" ON public.product_variants
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read inventory" ON public.inventory
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage inventory" ON public.inventory
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read product images" ON public.product_images
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage product images" ON public.product_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Carts & Cart Items (owner only)
CREATE POLICY "Users manage own cart" ON public.carts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own cart items" ON public.cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  );

-- Addresses (owner only)
CREATE POLICY "Users manage own addresses" ON public.addresses
  FOR ALL USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Coupons (admin only; public validates via server endpoint/RPC)
CREATE POLICY "Admin manage coupons" ON public.coupons
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Orders & Order Items (owner read; creation via RPC; admin update)
CREATE POLICY "Users read own orders or admin" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin update orders" ON public.orders
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Users read own order items or admin" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );

-- Student Listings (only approved visible publicly; owner can create/edit own; admin reviews all)
CREATE POLICY "Public read approved student listings" ON public.student_listings
  FOR SELECT USING (review_status = 'approved' OR auth.uid() = owner_id OR public.is_admin());

CREATE POLICY "Authenticated students create own listings" ON public.student_listings
  FOR INSERT WITH CHECK (
    auth.uid() = owner_id
    AND review_status = 'pending_review'
  );

CREATE POLICY "Owners update own pending/changes listings" ON public.student_listings
  FOR UPDATE USING (auth.uid() = owner_id)
  WITH CHECK (
    auth.uid() = owner_id
    AND review_status IN ('pending_review', 'changes_requested')
  );

CREATE POLICY "Admin manage all student listings" ON public.student_listings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Read listing images with listing access" ON public.listing_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_listings sl
      WHERE sl.id = listing_id AND (sl.review_status = 'approved' OR sl.owner_id = auth.uid() OR public.is_admin())
    )
  );
CREATE POLICY "Owners insert listing images" ON public.listing_images
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.student_listings sl WHERE sl.id = listing_id AND sl.owner_id = auth.uid())
    OR public.is_admin()
  );
CREATE POLICY "Owners delete listing images" ON public.listing_images
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.student_listings sl WHERE sl.id = listing_id AND sl.owner_id = auth.uid())
    OR public.is_admin()
  );

-- Equipment, Images, Availability
CREATE POLICY "Public read active equipment" ON public.equipment
  FOR SELECT USING (is_active = TRUE OR owner_id = auth.uid() OR public.is_admin());
CREATE POLICY "Owners update own equipment availability flag" ON public.equipment
  FOR UPDATE USING (owner_id = auth.uid() OR public.is_admin())
  WITH CHECK (owner_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admin manage equipment" ON public.equipment
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read equipment images" ON public.equipment_images
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage equipment images" ON public.equipment_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read equipment availability" ON public.equipment_availability
  FOR SELECT USING (TRUE);
CREATE POLICY "Owners and admin manage equipment availability" ON public.equipment_availability
  FOR ALL USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.equipment e WHERE e.id = equipment_id AND e.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.equipment e WHERE e.id = equipment_id AND e.owner_id = auth.uid()
    )
  );

-- Rental Bookings (renter, owner, or admin can read; mutations go through RPCs)
-- Public calendar availability view exposes only dates, not user details
CREATE OR REPLACE VIEW public.equipment_booked_dates AS
SELECT
  equipment_id,
  start_date,
  end_date,
  status
FROM public.rental_bookings
WHERE status IN ('approved', 'awaiting_payment', 'confirmed', 'active');

CREATE POLICY "Participants and admin read rental bookings" ON public.rental_bookings
  FOR SELECT USING (
    auth.uid() = renter_id OR auth.uid() = owner_id OR public.is_admin()
  );

CREATE POLICY "Participants and admin read booking history" ON public.booking_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.rental_bookings b
      WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR b.owner_id = auth.uid() OR public.is_admin())
    )
  );

-- Reviews
CREATE POLICY "Public read published reviews" ON public.reviews
  FOR SELECT USING (moderation_status = 'published' OR user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Authenticated users create reviews" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin moderate reviews" ON public.reviews
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Wishlists
CREATE POLICY "Users manage own wishlist" ON public.wishlists
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own wishlist items" ON public.wishlist_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid())
  );

-- Notifications
CREATE POLICY "Users read and mark own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin manage notifications" ON public.notifications
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Support Tickets
CREATE POLICY "Users read own tickets or admin" ON public.support_tickets
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Anyone can create support ticket" ON public.support_tickets
  FOR INSERT WITH CHECK (user_id IS NULL OR auth.uid() = user_id);
CREATE POLICY "Admin manage support tickets" ON public.support_tickets
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Disputes
CREATE POLICY "Participants read booking disputes" ON public.disputes
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.rental_bookings b
      WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR b.owner_id = auth.uid())
    )
  );
CREATE POLICY "Participants open disputes" ON public.disputes
  FOR INSERT WITH CHECK (
    auth.uid() = opened_by AND EXISTS (
      SELECT 1 FROM public.rental_bookings b
      WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR b.owner_id = auth.uid())
    )
  );
CREATE POLICY "Admin manage disputes" ON public.disputes
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Payments & Refunds
CREATE POLICY "Users read own payments or admin" ON public.payments
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin manage payments" ON public.payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Users read own refunds or admin" ON public.refunds
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.payments p WHERE p.id = payment_id AND p.user_id = auth.uid()
    )
  );
CREATE POLICY "Admin manage refunds" ON public.refunds
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Audit logs (admin read only)
CREATE POLICY "Admin read audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_admin());

-- Site settings, policies, FAQs
CREATE POLICY "Public read site settings" ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage site settings" ON public.site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read policies" ON public.policies FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage policies" ON public.policies
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read active faqs" ON public.faqs
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage faqs" ON public.faqs
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Storage Buckets (5MB max, strict image/PDF MIME types)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('equipment-images', 'equipment-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('listing-images', 'listing-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', TRUE, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('verification-docs', 'verification-docs', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Storage RLS policies
CREATE POLICY "Public view public images" ON storage.objects
  FOR SELECT USING (bucket_id IN ('product-images', 'equipment-images', 'listing-images', 'avatars'));

CREATE POLICY "Admin upload product and equipment images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('product-images', 'equipment-images') AND public.is_admin()
  );

CREATE POLICY "Users upload own listing images and avatars" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('listing-images', 'avatars', 'verification-docs')
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY "Users read own verification docs or admin" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'verification-docs'
    AND (
      public.is_admin()
      OR (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::TEXT)
    )
  );
