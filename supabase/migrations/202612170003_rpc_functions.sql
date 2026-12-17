-- Zameel | زميل — Atomic Server-Side RPC Functions
-- All prices, discounts, delivery fees, rental durations, and deposits are computed strictly on the server.

-- 1. Create Order from Authenticated User's Cart
CREATE OR REPLACE FUNCTION public.create_order_from_cart(
  p_fulfillment_type TEXT,
  p_payment_method TEXT,
  p_full_name TEXT,
  p_phone TEXT,
  p_email TEXT,
  p_university_id UUID,
  p_governorate TEXT,
  p_city TEXT,
  p_delivery_address TEXT,
  p_order_notes TEXT DEFAULT NULL,
  p_coupon_code TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_cart_id UUID;
  v_existing_order RECORD;
  v_subtotal INTEGER := 0;
  v_discount INTEGER := 0;
  v_delivery_fee INTEGER := 0;
  v_total INTEGER := 0;
  v_coupon RECORD;
  v_delivery_cfg JSONB;
  v_payment_cfg JSONB;
  v_order_id UUID;
  v_order_number TEXT;
  v_item RECORD;
  v_available INTEGER;
  v_item_count INTEGER := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'AUTHENTICATION_REQUIRED';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT id, order_number, total_piasters INTO v_existing_order
    FROM public.orders
    WHERE idempotency_key = p_idempotency_key AND user_id = v_user_id;
    IF FOUND THEN
      RETURN jsonb_build_object(
        'order_id', v_existing_order.id,
        'order_number', v_existing_order.order_number,
        'total_piasters', v_existing_order.total_piasters,
        'idempotent_replay', TRUE
      );
    END IF;
  END IF;

  -- Check configured payment methods
  SELECT value INTO v_payment_cfg FROM public.site_settings WHERE key = 'payment_methods';
  IF p_payment_method = 'online_pending' THEN
    RAISE EXCEPTION 'ONLINE_PAYMENT_NOT_CONFIGURED';
  END IF;
  IF p_payment_method = 'cod' AND COALESCE((v_payment_cfg->>'cod_enabled')::BOOLEAN, TRUE) = FALSE THEN
    RAISE EXCEPTION 'COD_DISABLED';
  END IF;
  IF p_payment_method = 'manual_transfer' AND COALESCE((v_payment_cfg->>'manual_transfer_enabled')::BOOLEAN, TRUE) = FALSE THEN
    RAISE EXCEPTION 'MANUAL_TRANSFER_DISABLED';
  END IF;

  SELECT id INTO v_cart_id FROM public.carts WHERE user_id = v_user_id;
  IF v_cart_id IS NULL THEN
    RAISE EXCEPTION 'CART_EMPTY';
  END IF;

  -- Lock inventory rows and compute authoritative subtotal
  FOR v_item IN
    SELECT
      ci.id AS cart_item_id,
      ci.product_id,
      ci.variant_id,
      ci.quantity,
      p.sku AS product_sku,
      p.name_en,
      p.name_ar,
      p.price_piasters AS base_price,
      p.is_active,
      p.is_archived,
      pv.sku AS variant_sku,
      pv.title_en AS variant_title_en,
      pv.price_piasters AS variant_price,
      inv.id AS inventory_id,
      inv.quantity_on_hand,
      inv.quantity_reserved
    FROM public.cart_items ci
    JOIN public.products p ON p.id = ci.product_id
    LEFT JOIN public.product_variants pv ON pv.id = ci.variant_id
    LEFT JOIN public.inventory inv ON inv.product_id = ci.product_id
      AND ((ci.variant_id IS NULL AND inv.variant_id IS NULL) OR inv.variant_id = ci.variant_id)
    WHERE ci.cart_id = v_cart_id
    FOR UPDATE OF inv
  LOOP
    IF NOT v_item.is_active OR v_item.is_archived THEN
      RAISE EXCEPTION 'PRODUCT_UNAVAILABLE:%', v_item.name_en;
    END IF;
    v_available := COALESCE(v_item.quantity_on_hand, 0) - COALESCE(v_item.quantity_reserved, 0);
    IF v_available < v_item.quantity THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK:%', v_item.name_en;
    END IF;

    v_item_count := v_item_count + 1;
    v_subtotal := v_subtotal + (COALESCE(v_item.variant_price, v_item.base_price) * v_item.quantity);
  END LOOP;

  IF v_item_count = 0 THEN
    RAISE EXCEPTION 'CART_EMPTY';
  END IF;

  -- Coupon calculation (server-side)
  IF p_coupon_code IS NOT NULL AND length(trim(p_coupon_code)) > 0 THEN
    SELECT * INTO v_coupon
    FROM public.coupons
    WHERE upper(code) = upper(trim(p_coupon_code))
      AND is_active = TRUE
      AND (starts_at IS NULL OR starts_at <= NOW())
      AND (expires_at IS NULL OR expires_at >= NOW())
      AND (usage_limit IS NULL OR used_count < usage_limit)
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'INVALID_COUPON';
    END IF;
    IF v_subtotal < v_coupon.min_order_piasters THEN
      RAISE EXCEPTION 'COUPON_MIN_ORDER_NOT_MET';
    END IF;

    IF v_coupon.discount_type = 'percentage' THEN
      v_discount := (v_subtotal * v_coupon.discount_value) / 100;
      IF v_coupon.max_discount_piasters IS NOT NULL THEN
        v_discount := LEAST(v_discount, v_coupon.max_discount_piasters);
      END IF;
    ELSE
      v_discount := LEAST(v_coupon.discount_value, v_subtotal);
    END IF;

    UPDATE public.coupons SET used_count = used_count + 1 WHERE id = v_coupon.id;
  END IF;

  -- Delivery fee calculation from site_settings
  SELECT value INTO v_delivery_cfg FROM public.site_settings WHERE key = 'delivery_rules';
  IF p_fulfillment_type = 'campus_pickup' THEN
    v_delivery_fee := COALESCE((v_delivery_cfg->>'campus_pickup_piasters')::INTEGER, 0);
  ELSE
    IF v_subtotal >= COALESCE((v_delivery_cfg->>'free_shipping_threshold_piasters')::INTEGER, 150000) THEN
      v_delivery_fee := 0;
    ELSIF lower(trim(p_governorate)) IN ('cairo', 'giza', 'القاهرة', 'الجيزة') THEN
      v_delivery_fee := COALESCE((v_delivery_cfg->>'cairo_giza_piasters')::INTEGER, 4500);
    ELSE
      v_delivery_fee := COALESCE((v_delivery_cfg->>'other_governorates_piasters')::INTEGER, 7500);
    END IF;
  END IF;

  v_total := GREATEST(0, v_subtotal - v_discount) + v_delivery_fee;
  v_order_number := 'ZML-' || to_char(NOW(), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::TEXT, '-', ''), 1, 6));

  INSERT INTO public.orders (
    order_number, user_id, status, fulfillment_type, payment_method, payment_status,
    subtotal_piasters, discount_piasters, delivery_fee_piasters, total_piasters,
    coupon_code, full_name, phone, email, university_id, governorate, city,
    delivery_address, order_notes, idempotency_key
  )
  VALUES (
    v_order_number, v_user_id, 'pending', p_fulfillment_type, p_payment_method,
    CASE WHEN p_payment_method = 'manual_transfer' THEN 'pending_verification' ELSE 'unpaid' END,
    v_subtotal, v_discount, v_delivery_fee, v_total,
    CASE WHEN v_discount > 0 THEN upper(trim(p_coupon_code)) ELSE NULL END,
    p_full_name, p_phone, p_email, p_university_id, p_governorate, p_city,
    p_delivery_address, p_order_notes, p_idempotency_key
  )
  RETURNING id INTO v_order_id;

  -- Insert order_items and deduct inventory
  FOR v_item IN
    SELECT
      ci.product_id, ci.variant_id, ci.quantity,
      p.sku AS product_sku, p.name_en, p.name_ar, p.price_piasters AS base_price,
      pv.sku AS variant_sku, pv.title_en AS variant_title_en, pv.price_piasters AS variant_price,
      inv.id AS inventory_id
    FROM public.cart_items ci
    JOIN public.products p ON p.id = ci.product_id
    LEFT JOIN public.product_variants pv ON pv.id = ci.variant_id
    LEFT JOIN public.inventory inv ON inv.product_id = ci.product_id
      AND ((ci.variant_id IS NULL AND inv.variant_id IS NULL) OR inv.variant_id = ci.variant_id)
    WHERE ci.cart_id = v_cart_id
  LOOP
    INSERT INTO public.order_items (
      order_id, product_id, variant_id, sku, name_en, name_ar, variant_title,
      unit_price_piasters, quantity, line_total_piasters
    )
    VALUES (
      v_order_id,
      v_item.product_id,
      v_item.variant_id,
      COALESCE(v_item.variant_sku, v_item.product_sku),
      v_item.name_en,
      v_item.name_ar,
      v_item.variant_title_en,
      COALESCE(v_item.variant_price, v_item.base_price),
      v_item.quantity,
      COALESCE(v_item.variant_price, v_item.base_price) * v_item.quantity
    );

    UPDATE public.inventory
    SET quantity_on_hand = quantity_on_hand - v_item.quantity, updated_at = NOW()
    WHERE id = v_item.inventory_id;

    UPDATE public.products
    SET sales_count = sales_count + v_item.quantity
    WHERE id = v_item.product_id;
  END LOOP;

  -- Create payment record
  INSERT INTO public.payments (entity_type, order_id, user_id, provider, amount_piasters, status)
  VALUES (
    'order',
    v_order_id,
    v_user_id,
    CASE WHEN p_payment_method = 'manual_transfer' THEN 'manual_transfer' ELSE 'cod' END,
    v_total,
    'pending'
  );

  -- Clear user's cart
  DELETE FROM public.cart_items WHERE cart_id = v_cart_id;
  UPDATE public.carts SET coupon_code = NULL, updated_at = NOW() WHERE id = v_cart_id;

  -- Notify user
  INSERT INTO public.notifications (user_id, type, title_en, title_ar, body_en, body_ar, link_url)
  VALUES (
    v_user_id,
    'order_confirmation',
    'Order Received: ' || v_order_number,
    'تم استلام طلبك: ' || v_order_number,
    'Your order has been placed and is being reviewed.',
    'تم تسجيل طلبك بنجاح وجاري مراجعته.',
    '/dashboard/orders'
  );

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_piasters', v_subtotal,
    'discount_piasters', v_discount,
    'delivery_fee_piasters', v_delivery_fee,
    'total_piasters', v_total
  );
END;
$$;

-- 2. Create Rental Booking (atomic lock + overlap check + server price calculation)
CREATE OR REPLACE FUNCTION public.create_rental_booking(
  p_equipment_id UUID,
  p_start_date DATE,
  p_end_date DATE,
  p_payment_method TEXT DEFAULT 'cod',
  p_renter_notes TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_renter_id UUID := auth.uid();
  v_eq RECORD;
  v_existing RECORD;
  v_days INTEGER;
  v_rental_subtotal INTEGER;
  v_service_fee INTEGER;
  v_total INTEGER;
  v_fee_pct INTEGER;
  v_booking_id UUID;
  v_booking_number TEXT;
  v_rental_cfg JSONB;
BEGIN
  IF v_renter_id IS NULL THEN
    RAISE EXCEPTION 'AUTHENTICATION_REQUIRED';
  END IF;
  IF p_start_date < CURRENT_DATE THEN
    RAISE EXCEPTION 'START_DATE_IN_PAST';
  END IF;
  IF p_end_date < p_start_date THEN
    RAISE EXCEPTION 'INVALID_DATE_RANGE';
  END IF;
  IF p_payment_method = 'online_pending' THEN
    RAISE EXCEPTION 'ONLINE_PAYMENT_NOT_CONFIGURED';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT id, booking_number, total_piasters INTO v_existing
    FROM public.rental_bookings
    WHERE idempotency_key = p_idempotency_key AND renter_id = v_renter_id;
    IF FOUND THEN
      RETURN jsonb_build_object(
        'booking_id', v_existing.id,
        'booking_number', v_existing.booking_number,
        'total_piasters', v_existing.total_piasters,
        'idempotent_replay', TRUE
      );
    END IF;
  END IF;

  -- Lock equipment row to prevent race conditions
  SELECT * INTO v_eq FROM public.equipment WHERE id = p_equipment_id FOR UPDATE;
  IF NOT FOUND OR NOT v_eq.is_active OR NOT v_eq.is_available THEN
    RAISE EXCEPTION 'EQUIPMENT_UNAVAILABLE';
  END IF;

  IF v_eq.owner_id IS NOT NULL AND v_eq.owner_id = v_renter_id THEN
    RAISE EXCEPTION 'CANNOT_BOOK_OWN_EQUIPMENT';
  END IF;

  v_days := (p_end_date - p_start_date) + 1;
  IF v_days < v_eq.min_rental_days OR v_days > v_eq.max_rental_days THEN
    RAISE EXCEPTION 'DURATION_OUT_OF_RANGE';
  END IF;

  -- Check owner/maintenance blocks
  IF EXISTS (
    SELECT 1 FROM public.equipment_availability ea
    WHERE ea.equipment_id = p_equipment_id
      AND daterange(ea.start_date, ea.end_date, '[]') && daterange(p_start_date, p_end_date, '[]')
  ) THEN
    RAISE EXCEPTION 'EQUIPMENT_BLOCKED_DATES';
  END IF;

  -- Check overlapping confirmed/approved/active/awaiting_payment bookings
  IF EXISTS (
    SELECT 1 FROM public.rental_bookings rb
    WHERE rb.equipment_id = p_equipment_id
      AND rb.status IN ('approved', 'awaiting_payment', 'confirmed', 'active')
      AND daterange(rb.start_date, rb.end_date, '[]') && daterange(p_start_date, p_end_date, '[]')
  ) THEN
    RAISE EXCEPTION 'DATES_ALREADY_BOOKED';
  END IF;

  SELECT value INTO v_rental_cfg FROM public.site_settings WHERE key = 'rental_rules';
  v_fee_pct := COALESCE((v_rental_cfg->>'platform_service_fee_percent')::INTEGER, 5);

  v_rental_subtotal := v_eq.daily_rate_piasters * v_days;
  v_service_fee := (v_rental_subtotal * v_fee_pct) / 100;
  v_total := v_rental_subtotal + v_eq.deposit_piasters + v_service_fee;
  v_booking_number := 'RNT-' || to_char(NOW(), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::TEXT, '-', ''), 1, 6));

  INSERT INTO public.rental_bookings (
    booking_number, equipment_id, renter_id, owner_id, status,
    start_date, end_date, rental_days, daily_rate_piasters,
    rental_subtotal_piasters, deposit_piasters, service_fee_piasters, total_piasters,
    payment_method, payment_status, pickup_location, renter_notes, idempotency_key
  )
  VALUES (
    v_booking_number, p_equipment_id, v_renter_id, v_eq.owner_id, 'pending',
    p_start_date, p_end_date, v_days, v_eq.daily_rate_piasters,
    v_rental_subtotal, v_eq.deposit_piasters, v_service_fee, v_total,
    p_payment_method,
    CASE WHEN p_payment_method = 'manual_transfer' THEN 'pending_verification' ELSE 'unpaid' END,
    v_eq.pickup_location_en, p_renter_notes, p_idempotency_key
  )
  RETURNING id INTO v_booking_id;

  INSERT INTO public.booking_status_history (booking_id, from_status, to_status, changed_by, notes)
  VALUES (v_booking_id, NULL, 'pending', v_renter_id, 'Booking request submitted');

  -- Notify renter
  INSERT INTO public.notifications (user_id, type, title_en, title_ar, body_en, body_ar, link_url)
  VALUES (
    v_renter_id,
    'booking_request',
    'Rental Request Submitted: ' || v_booking_number,
    'تم إرسال طلب التأجير: ' || v_booking_number,
    'Your booking request is pending approval.',
    'طلب التأجير الخاص بك قيد المراجعة.',
    '/dashboard/rentals'
  );

  -- Notify student owner if student-owned
  IF v_eq.owner_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title_en, title_ar, body_en, body_ar, link_url)
    VALUES (
      v_eq.owner_id,
      'booking_request_received',
      'New Rental Request: ' || v_booking_number,
      'طلب تأجير جديد: ' || v_booking_number,
      'A student requested to rent your equipment.',
      'تلقيت طلب تأجير جديد لمعداتك.',
      '/dashboard/listings'
    );
  END IF;

  RETURN jsonb_build_object(
    'booking_id', v_booking_id,
    'booking_number', v_booking_number,
    'rental_days', v_days,
    'rental_subtotal_piasters', v_rental_subtotal,
    'deposit_piasters', v_eq.deposit_piasters,
    'service_fee_piasters', v_service_fee,
    'total_piasters', v_total
  );
END;
$$;

-- 3. Transition Rental Booking Status (strict state machine + authorization)
CREATE OR REPLACE FUNCTION public.transition_booking_status(
  p_booking_id UUID,
  p_next_status TEXT,
  p_notes TEXT DEFAULT NULL,
  p_return_condition TEXT DEFAULT NULL,
  p_deposit_settlement TEXT DEFAULT NULL,
  p_deposit_refunded_piasters INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_is_admin BOOLEAN := public.is_admin(v_actor);
  v_b RECORD;
  v_is_owner BOOLEAN;
  v_is_renter BOOLEAN;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'AUTHENTICATION_REQUIRED';
  END IF;

  SELECT * INTO v_b FROM public.rental_bookings WHERE id = p_booking_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'BOOKING_NOT_FOUND';
  END IF;

  v_is_owner := (v_b.owner_id IS NOT NULL AND v_b.owner_id = v_actor);
  v_is_renter := (v_b.renter_id = v_actor);

  IF NOT (v_is_admin OR v_is_owner OR v_is_renter) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  -- Validate allowed transitions and permissions
  IF p_next_status IN ('approved', 'rejected', 'awaiting_payment', 'confirmed', 'active', 'returned', 'completed') THEN
    IF NOT (v_is_admin OR v_is_owner) THEN
      RAISE EXCEPTION 'ONLY_OWNER_OR_ADMIN';
    END IF;
  END IF;

  IF p_next_status = 'cancelled' THEN
    IF v_b.status NOT IN ('pending', 'approved', 'awaiting_payment', 'confirmed') THEN
      RAISE EXCEPTION 'CANNOT_CANCEL_ACTIVE_OR_FINISHED';
    END IF;
    IF NOT (v_is_renter OR v_is_admin) THEN
      RAISE EXCEPTION 'ONLY_RENTER_OR_ADMIN_CAN_CANCEL';
    END IF;
  END IF;

  IF p_next_status = 'disputed' AND v_b.status NOT IN ('active', 'returned', 'completed') THEN
    RAISE EXCEPTION 'INVALID_DISPUTE_TRANSITION';
  END IF;

  -- Note: GIST exclusion constraint on rental_bookings automatically blocks overlapping
  -- transitions into approved/awaiting_payment/confirmed/active!

  UPDATE public.rental_bookings
  SET
    status = p_next_status,
    handover_at = CASE WHEN p_next_status = 'active' AND handover_at IS NULL THEN NOW() ELSE handover_at END,
    handover_notes = CASE WHEN p_next_status = 'active' AND p_notes IS NOT NULL THEN p_notes ELSE handover_notes END,
    returned_at = CASE WHEN p_next_status = 'returned' AND returned_at IS NULL THEN NOW() ELSE returned_at END,
    return_condition = COALESCE(p_return_condition, return_condition),
    return_notes = CASE WHEN p_next_status = 'returned' AND p_notes IS NOT NULL THEN p_notes ELSE return_notes END,
    deposit_settlement = COALESCE(p_deposit_settlement, deposit_settlement),
    deposit_refunded_piasters = COALESCE(p_deposit_refunded_piasters, deposit_refunded_piasters),
    cancellation_reason = CASE WHEN p_next_status = 'cancelled' THEN COALESCE(p_notes, cancellation_reason) ELSE cancellation_reason END,
    updated_at = NOW()
  WHERE id = p_booking_id;

  INSERT INTO public.booking_status_history (booking_id, from_status, to_status, changed_by, notes)
  VALUES (p_booking_id, v_b.status, p_next_status, v_actor, p_notes);

  -- Notify renter on status change
  INSERT INTO public.notifications (user_id, type, title_en, title_ar, body_en, body_ar, link_url)
  VALUES (
    v_b.renter_id,
    'booking_status_update',
    'Booking ' || v_b.booking_number || ' is now ' || p_next_status,
    'تحديث حالة الحجز ' || v_b.booking_number || ': ' || p_next_status,
    COALESCE(p_notes, 'Your rental booking status has been updated.'),
    COALESCE(p_notes, 'تم تحديث حالة حجز المعدات الخاص بك.'),
    '/dashboard/rentals'
  );

  IF v_is_admin THEN
    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, before_data, after_data)
    VALUES (
      v_actor,
      'transition_booking_status',
      'rental_booking',
      p_booking_id::TEXT,
      jsonb_build_object('status', v_b.status),
      jsonb_build_object('status', p_next_status, 'notes', p_notes)
    );
  END IF;

  RETURN jsonb_build_object('booking_id', p_booking_id, 'from_status', v_b.status, 'to_status', p_next_status);
END;
$$;

-- 4. Admin Review Student Listing -> Promotes approved listing to equipment table
CREATE OR REPLACE FUNCTION public.review_student_listing(
  p_listing_id UUID,
  p_decision TEXT,
  p_feedback TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin UUID := auth.uid();
  v_l RECORD;
  v_slug TEXT;
  v_eq_id UUID;
BEGIN
  IF NOT public.is_admin(v_admin) THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED';
  END IF;
  IF p_decision NOT IN ('approved', 'rejected', 'changes_requested', 'suspended') THEN
    RAISE EXCEPTION 'INVALID_DECISION';
  END IF;

  SELECT * INTO v_l FROM public.student_listings WHERE id = p_listing_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'LISTING_NOT_FOUND';
  END IF;

  UPDATE public.student_listings
  SET
    review_status = p_decision,
    admin_feedback = p_feedback,
    reviewed_by = v_admin,
    reviewed_at = NOW(),
    updated_at = NOW()
  WHERE id = p_listing_id;

  IF p_decision = 'approved' THEN
    v_slug := regexp_replace(lower(v_l.title_en), '[^a-z0-9]+', '-', 'g') || '-' || substr(replace(v_l.id::TEXT, '-', ''), 1, 6);
    INSERT INTO public.equipment (
      owner_id, owner_type, source_student_listing_id, category_id, slug,
      name_en, name_ar, description_en, description_ar, specs,
      daily_rate_piasters, deposit_piasters, condition_status, verification_status,
      pickup_location_en, pickup_location_ar, rental_conditions_en, rental_conditions_ar,
      is_available, is_active
    )
    VALUES (
      v_l.owner_id, 'student', v_l.id, v_l.category_id, v_slug,
      v_l.title_en, v_l.title_ar, v_l.description_en, v_l.description_ar, v_l.specs,
      v_l.daily_rate_piasters, v_l.deposit_piasters, v_l.condition_status, 'verified',
      v_l.pickup_location_en, v_l.pickup_location_ar, v_l.rental_rules_en, v_l.rental_rules_ar,
      TRUE, TRUE
    )
    ON CONFLICT (source_student_listing_id) DO UPDATE SET
      name_en = EXCLUDED.name_en,
      name_ar = EXCLUDED.name_ar,
      description_en = EXCLUDED.description_en,
      description_ar = EXCLUDED.description_ar,
      daily_rate_piasters = EXCLUDED.daily_rate_piasters,
      deposit_piasters = EXCLUDED.deposit_piasters,
      condition_status = EXCLUDED.condition_status,
      pickup_location_en = EXCLUDED.pickup_location_en,
      pickup_location_ar = EXCLUDED.pickup_location_ar,
      rental_conditions_en = EXCLUDED.rental_conditions_en,
      rental_conditions_ar = EXCLUDED.rental_conditions_ar,
      is_active = TRUE
    RETURNING id INTO v_eq_id;

    -- Sync listing images to equipment_images
    DELETE FROM public.equipment_images WHERE equipment_id = v_eq_id;
    INSERT INTO public.equipment_images (equipment_id, url, sort_order, is_primary)
    SELECT v_eq_id, url, sort_order, is_primary FROM public.listing_images WHERE listing_id = p_listing_id;
  ELSE
    UPDATE public.equipment SET is_active = FALSE WHERE source_student_listing_id = p_listing_id;
  END IF;

  INSERT INTO public.notifications (user_id, type, title_en, title_ar, body_en, body_ar, link_url)
  VALUES (
    v_l.owner_id,
    'listing_review',
    'Listing Review: ' || p_decision,
    'مراجعة إعلان المعدات: ' || p_decision,
    COALESCE(p_feedback, 'Your student equipment listing status was updated.'),
    COALESCE(p_feedback, 'تم تحديث حالة مراجعة إعلان المعدات الخاص بك.'),
    '/dashboard/listings'
  );

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, before_data, after_data)
  VALUES (
    v_admin, 'review_student_listing', 'student_listing', p_listing_id::TEXT,
    jsonb_build_object('review_status', v_l.review_status),
    jsonb_build_object('review_status', p_decision, 'feedback', p_feedback)
  );

  RETURN jsonb_build_object('listing_id', p_listing_id, 'review_status', p_decision, 'equipment_id', v_eq_id);
END;
$$;
