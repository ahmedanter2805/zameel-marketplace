import type { Locale } from "./types";

/**
 * Formats integer piasters (1 EGP = 100 piasters) cleanly into localized EGP string.
 */
export function formatEGP(piasters: number, locale: Locale = "en"): string {
  const safe = Number.isFinite(piasters) ? Math.round(piasters) : 0;
  const egp = safe / 100;
  const formatted = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    minimumFractionDigits: safe % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(egp);

  return locale === "ar" ? `${formatted} ج.م` : `${formatted} EGP`;
}

/**
 * Calculates discount percentage when compare_at_piasters > price_piasters.
 */
export function getDiscountPercent(pricePiasters: number, compareAtPiasters: number | null): number {
  if (!compareAtPiasters || compareAtPiasters <= pricePiasters || compareAtPiasters <= 0) {
    return 0;
  }
  return Math.round(((compareAtPiasters - pricePiasters) / compareAtPiasters) * 100);
}

/**
 * Inclusive rental day calculation from YYYY-MM-DD strings.
 * E.g. 2026-12-20 to 2026-12-22 = 3 days.
 */
export function calculateRentalDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }
  const diffMs = end.getTime() - start.getTime();
  if (diffMs < 0) return 0;
  return Math.floor(diffMs / 86_400_000) + 1;
}

/**
 * Checks if two inclusive YYYY-MM-DD date ranges overlap.
 */
export function dateRangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

/**
 * Computes authoritative rental pricing breakdown in integer piasters.
 */
export function calculateRentalBreakdown(params: {
  dailyRatePiasters: number;
  depositPiasters: number;
  days: number;
  serviceFeePercent?: number;
}) {
  const feePct = params.serviceFeePercent ?? 5;
  const rentalSubtotalPiasters = Math.max(0, Math.round(params.dailyRatePiasters)) * Math.max(0, params.days);
  const serviceFeePiasters = Math.floor((rentalSubtotalPiasters * feePct) / 100);
  const depositPiasters = Math.max(0, Math.round(params.depositPiasters));
  const totalPiasters = rentalSubtotalPiasters + serviceFeePiasters + depositPiasters;

  return {
    days: params.days,
    rentalSubtotalPiasters,
    serviceFeePiasters,
    depositPiasters,
    totalPiasters,
  };
}

/**
 * Calculates delivery fee in piasters using configured platform delivery rules.
 */
export function calculateDeliveryFee(params: {
  fulfillmentType: "delivery" | "campus_pickup";
  subtotalPiasters: number;
  governorate: string;
  rules?: {
    campus_pickup_piasters?: number;
    cairo_giza_piasters?: number;
    other_governorates_piasters?: number;
    free_shipping_threshold_piasters?: number;
  };
}): number {
  if (params.fulfillmentType === "campus_pickup") {
    return params.rules?.campus_pickup_piasters ?? 0;
  }
  const threshold = params.rules?.free_shipping_threshold_piasters ?? 150000;
  if (params.subtotalPiasters >= threshold) {
    return 0;
  }
  const gov = params.governorate.trim().toLowerCase();
  if (["cairo", "giza", "القاهرة", "الجيزة"].includes(gov)) {
    return params.rules?.cairo_giza_piasters ?? 4500;
  }
  return params.rules?.other_governorates_piasters ?? 7500;
}
