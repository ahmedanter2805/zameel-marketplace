import { z } from "zod";

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const pgUuid = z.string().regex(uuidRegex, "Invalid UUID");

export const checkoutSchema = z.object({
  fulfillment_type: z.enum(["delivery", "campus_pickup"]),
  payment_method: z.enum(["cod", "manual_transfer", "online_pending"]),
  full_name: z.string().trim().min(3).max(120),
  phone: z.string().trim().min(8).max(24),
  email: z.string().trim().email(),
  university_id: pgUuid.nullable().optional(),
  governorate: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(60),
  delivery_address: z.string().trim().min(5).max(400),
  order_notes: z.string().trim().max(500).optional().nullable(),
  coupon_code: z.string().trim().max(40).optional().nullable(),
  idempotency_key: z.string().trim().min(8).max(80).optional(),
});

export const rentalBookingSchema = z.object({
  equipment_id: pgUuid,
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  payment_method: z.enum(["cod", "manual_transfer", "online_pending"]).default("cod"),
  renter_notes: z.string().trim().max(500).optional().nullable(),
  accepted_terms: z.literal(true),
  idempotency_key: z.string().trim().min(8).max(80).optional(),
});

export const studentListingSchema = z.object({
  category_id: pgUuid,
  title_en: z.string().trim().min(4).max(140),
  title_ar: z.string().trim().min(4).max(140),
  description_en: z.string().trim().min(15).max(2000),
  description_ar: z.string().trim().min(15).max(2000),
  condition_status: z.enum(["new", "like_new", "good", "fair"]),
  daily_rate_egp: z.number().positive().max(25000),
  deposit_egp: z.number().min(0).max(100000),
  available_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  available_until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  pickup_location_en: z.string().trim().min(3).max(200),
  pickup_location_ar: z.string().trim().min(3).max(200),
  rental_rules_en: z.string().trim().max(800).optional().nullable(),
  rental_rules_ar: z.string().trim().max(800).optional().nullable(),
  contact_method: z.enum(["platform_booking", "platform_and_phone"]).default("platform_booking"),
  specs: z.record(z.string(), z.string()).optional().default({}),
  image_urls: z.array(z.string().min(1)).max(6).optional().default([]),
});

export const supportTicketSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().max(24).optional().nullable(),
  category: z.enum(["general", "order", "rental", "report_listing", "verification"]).default("general"),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(3000),
  related_entity_type: z.string().trim().max(40).optional().nullable(),
  related_entity_id: pgUuid.optional().nullable(),
});

export const reviewSchema = z.object({
  target_type: z.enum(["product", "equipment"]),
  product_id: pgUuid.nullable().optional(),
  equipment_id: pgUuid.nullable().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().nullable(),
  comment: z.string().trim().min(5).max(1500),
});

export const disputeSchema = z.object({
  booking_id: pgUuid,
  reason: z.string().trim().min(4).max(140),
  description: z.string().trim().min(10).max(2000),
});

export const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
export const ALLOWED_VERIFICATION_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

export function validateUploadFile(
  file: { type: string; size: number },
  allowPdf = false
): { ok: true } | { ok: false; error: string } {
  const allowed = allowPdf ? ALLOWED_VERIFICATION_MIMES : ALLOWED_IMAGE_MIMES;
  if (!allowed.has(file.type)) {
    return {
      ok: false,
      error: allowPdf
        ? "Only JPG, PNG, WebP, or PDF files are allowed."
        : "Only JPG, PNG, or WebP images are allowed.",
    };
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "File size must be between 1 byte and 5 MB." };
  }
  return { ok: true };
}
