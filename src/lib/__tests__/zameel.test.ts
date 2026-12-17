import { describe, expect, it } from "vitest";
import {
  calculateDeliveryFee,
  calculateRentalBreakdown,
  calculateRentalDays,
  dateRangesOverlap,
  formatEGP,
  getDiscountPercent,
} from "@/lib/money";
import {
  checkoutSchema,
  rentalBookingSchema,
  studentListingSchema,
  validateUploadFile,
} from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { en } from "@/lib/i18n/en";
import { ar } from "@/lib/i18n/ar";

describe("Zameel Money & Piaster Precision", () => {
  it("formats integer piasters cleanly in English and Arabic", () => {
    expect(formatEGP(34500, "en")).toContain("345");
    expect(formatEGP(34500, "en")).toContain("EGP");
    expect(formatEGP(34500, "ar")).toContain("ج.م");
    expect(formatEGP(5550, "en")).toContain("55.5");
  });

  it("calculates discount percentages accurately", () => {
    expect(getDiscountPercent(34500, 41000)).toBe(16);
    expect(getDiscountPercent(34500, null)).toBe(0);
    expect(getDiscountPercent(34500, 30000)).toBe(0);
  });

  it("calculates delivery fees per configured rules", () => {
    expect(
      calculateDeliveryFee({
        fulfillmentType: "campus_pickup",
        subtotalPiasters: 20000,
        governorate: "Cairo",
      })
    ).toBe(0);
    expect(
      calculateDeliveryFee({
        fulfillmentType: "delivery",
        subtotalPiasters: 50000,
        governorate: "Cairo",
      })
    ).toBe(4500);
    expect(
      calculateDeliveryFee({
        fulfillmentType: "delivery",
        subtotalPiasters: 50000,
        governorate: "Alexandria",
      })
    ).toBe(7500);
    expect(
      calculateDeliveryFee({
        fulfillmentType: "delivery",
        subtotalPiasters: 160000,
        governorate: "Alexandria",
      })
    ).toBe(0);
  });
});

describe("Zameel Rental Duration, Overlap & Pricing", () => {
  it("calculates inclusive rental days", () => {
    expect(calculateRentalDays("2026-12-20", "2026-12-20")).toBe(1);
    expect(calculateRentalDays("2026-12-20", "2026-12-22")).toBe(3);
    expect(calculateRentalDays("2026-12-22", "2026-12-20")).toBe(0);
  });

  it("detects overlapping rental ranges accurately", () => {
    expect(dateRangesOverlap("2026-12-20", "2026-12-22", "2026-12-22", "2026-12-25")).toBe(true);
    expect(dateRangesOverlap("2026-12-20", "2026-12-22", "2026-12-23", "2026-12-25")).toBe(false);
    expect(dateRangesOverlap("2026-12-21", "2026-12-24", "2026-12-20", "2026-12-25")).toBe(true);
  });

  it("computes integer piaster rental breakdown", () => {
    const res = calculateRentalBreakdown({
      dailyRatePiasters: 25000,
      depositPiasters: 150000,
      days: 3,
      serviceFeePercent: 5,
    });
    expect(res.rentalSubtotalPiasters).toBe(75000);
    expect(res.serviceFeePiasters).toBe(3750);
    expect(res.depositPiasters).toBe(150000);
    expect(res.totalPiasters).toBe(228750);
  });
});

describe("Validation, Uploads, Rate Limiting & i18n Parity", () => {
  it("validates checkout and rental booking payloads", () => {
    const validCheckout = checkoutSchema.safeParse({
      fulfillment_type: "delivery",
      payment_method: "cod",
      full_name: "Kirolos Milad",
      phone: "01001234567",
      email: "kirolos@iu.edu.eg",
      governorate: "Cairo",
      city: "New Cairo",
      delivery_address: "Innovation University Campus Building B",
    });
    expect(validCheckout.success).toBe(true);

    const invalidBooking = rentalBookingSchema.safeParse({
      equipment_id: "not-a-uuid",
      start_date: "2026-12-20",
      end_date: "2026-12-22",
      accepted_terms: false,
    });
    expect(invalidBooking.success).toBe(false);

    const validListing = studentListingSchema.safeParse({
      category_id: "20000000-0000-0000-0000-000000000008",
      title_en: "Saleae Logic Analyzer",
      title_ar: "محلل إشارات رقمي",
      description_en: "8-channel USB logic analyzer in great working order.",
      description_ar: "محلل إشارات رقمي 8 قنوات بحالة ممتازة للاستخدام الجامعي.",
      condition_status: "like_new",
      daily_rate_egp: 90,
      deposit_egp: 400,
      pickup_location_en: "IU Gate 1",
      pickup_location_ar: "بوابة 1 جامعة الابتكار",
    });
    expect(validListing.success).toBe(true);
  });

  it("enforces upload MIME type and 5MB limit", () => {
    expect(validateUploadFile({ type: "image/png", size: 1024 }).ok).toBe(true);
    expect(validateUploadFile({ type: "application/x-msdownload", size: 1024 }).ok).toBe(false);
    expect(validateUploadFile({ type: "image/jpeg", size: 6 * 1024 * 1024 }).ok).toBe(false);
    expect(validateUploadFile({ type: "application/pdf", size: 1024 }, true).ok).toBe(true);
  });

  it("enforces sliding window rate limits", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });

  it("keeps full key parity between English and Arabic dictionaries", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(ar).sort());
    for (const section of Object.keys(en) as Array<keyof typeof en>) {
      expect(Object.keys(en[section]).sort()).toEqual(Object.keys(ar[section]).sort());
    }
  });
});
