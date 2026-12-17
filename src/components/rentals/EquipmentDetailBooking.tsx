"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Flag,
  MapPin,
  Shield,
  Star,
} from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import {
  calculateRentalBreakdown,
  calculateRentalDays,
  dateRangesOverlap,
  formatEGP,
} from "@/lib/money";
import { pickLocalized } from "@/lib/i18n";
import type { BookedRange, Equipment, Review } from "@/lib/types";

export function EquipmentDetailBooking({
  equipment,
  bookedRanges,
  initialReviews,
  serviceFeePercent,
}: {
  equipment: Equipment;
  bookedRanges: BookedRange[];
  initialReviews: Review[];
  serviceFeePercent: number;
}) {
  const { locale, t } = useLocale();
  const { isAuthenticated } = useStore();

  const todayStr = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "manual_transfer">("cod");
  const [notes, setNotes] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<{
    ok: boolean;
    message: string;
    bookingNumber?: string;
  } | null>(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportMsg, setReportMsg] = useState<string | null>(null);

  const name = pickLocalized(equipment as unknown as Record<string, unknown>, "name", locale);
  const desc = pickLocalized(equipment as unknown as Record<string, unknown>, "description", locale);
  const pickup = pickLocalized(equipment as unknown as Record<string, unknown>, "pickup_location", locale);
  const conditions = pickLocalized(equipment as unknown as Record<string, unknown>, "rental_conditions", locale);
  const primaryImage = equipment.images?.find((i) => i.is_primary) ?? equipment.images?.[0];

  const days = useMemo(() => calculateRentalDays(startDate, endDate), [startDate, endDate]);
  const hasConflict = useMemo(() => {
    if (!startDate || !endDate || days <= 0) return false;
    return bookedRanges.some((r) => dateRangesOverlap(startDate, endDate, r.start_date, r.end_date));
  }, [startDate, endDate, days, bookedRanges]);

  const durationValid =
    days >= equipment.min_rental_days && days <= equipment.max_rental_days;

  const breakdown = useMemo(
    () =>
      calculateRentalBreakdown({
        dailyRatePiasters: equipment.daily_rate_piasters,
        depositPiasters: equipment.deposit_piasters,
        days,
        serviceFeePercent,
      }),
    [equipment.daily_rate_piasters, equipment.deposit_piasters, days, serviceFeePercent]
  );

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingResult(null);
    if (!isAuthenticated) {
      setBookingResult({ ok: false, message: t.rental.ownerLoginRequired });
      return;
    }
    if (hasConflict) {
      setBookingResult({ ok: false, message: t.rental.dateConflictError });
      return;
    }

    setSubmitting(true);
    try {
      const idempotencyKey = `rnt-${equipment.id.slice(0, 8)}-${startDate}-${endDate}-${Date.now()}`;
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipment_id: equipment.id,
          start_date: startDate,
          end_date: endDate,
          payment_method: paymentMethod,
          renter_notes: notes,
          accepted_terms: acceptedTerms,
          idempotency_key: idempotencyKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingResult({ ok: false, message: data.error ?? "Booking failed." });
      } else {
        setBookingResult({
          ok: true,
          message:
            locale === "ar"
              ? `تم إرسال طلب الحجز رقم ${data.booking_number} بنجاح! يمكنك متابعته من لوحة التحكم.`
              : `Booking request ${data.booking_number} submitted! Track its status in your dashboard.`,
          bookingNumber: data.booking_number,
        });
      }
    } catch {
      setBookingResult({ ok: false, message: "Network error while creating booking." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Platform User",
        email: "report@zameel.edu.eg",
        category: "report_listing",
        subject: `Report equipment: ${equipment.slug}`,
        message: reportReason,
        related_entity_type: "equipment",
        related_entity_id: equipment.id,
      }),
    });
    const data = await res.json();
    setReportMsg(
      res.ok
        ? locale === "ar"
          ? "تم إرسال البلاغ للإدارة للمراجعة."
          : "Report submitted to Zameel moderators."
        : data.error ?? "Unable to submit report."
    );
    if (res.ok) setReportReason("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Images, Description, Specs, Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative aspect-[4/3] rounded-2xl border border-[#E4E1D8] bg-white overflow-hidden">
            <Image
              src={primaryImage?.url ?? "https://upload.wikimedia.org/wikipedia/commons/7/79/Tektronix_475A_oscilloscope.jpg"}
              alt={name}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute top-3 start-3 flex flex-wrap gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold text-white ${
                  equipment.owner_type === "student" ? "bg-[#FF6B4A]" : "bg-[#4B329B]"
                }`}
              >
                {equipment.owner_type === "student"
                  ? t.rental.studentOwned
                  : t.rental.platformOwned}
              </span>
              <span className="rounded-full bg-[#FFC857] text-[#151D42] px-3 py-1 text-xs font-bold">
                {t.rental.rentEquipmentBadge}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-[#4B329B]">
                <CheckCircle2 className="h-4 w-4" />
                {t.rental.verifiedBadge} • {t.rental.condition}: {equipment.condition_status}
              </span>
              <button
                type="button"
                onClick={() => setReportOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-[#5A6072] hover:text-[#FF6B4A]"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{locale === "ar" ? "الإبلاغ عن إعلان" : "Report Listing"}</span>
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">{name}</h1>
            <p className="text-sm sm:text-base text-[#5A6072] leading-relaxed">{desc}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
              <div className="rounded-xl bg-[#F7F6F2] p-3.5 flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#4B329B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#5A6072]">{t.rental.pickupLocation}</p>
                  <p className="font-semibold text-[#14192D]">{pickup}</p>
                </div>
              </div>
              <div className="rounded-xl bg-[#F7F6F2] p-3.5 flex items-start gap-2.5">
                <Shield className="h-4 w-4 text-[#1F2A5C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#5A6072]">{t.rental.deposit}</p>
                  <p className="font-semibold text-[#14192D]">
                    {equipment.deposit_piasters > 0
                      ? formatEGP(equipment.deposit_piasters, locale)
                      : t.rental.noDeposit}
                  </p>
                </div>
              </div>
            </div>

            {conditions && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs sm:text-sm text-[#5B4100]">
                <p className="font-bold mb-1">{t.rental.conditionsTitle}</p>
                <p>{conditions}</p>
              </div>
            )}
          </div>

          {reportOpen && (
            <form
              onSubmit={handleReportSubmit}
              className="rounded-2xl border border-red-200 bg-red-50/50 p-4 space-y-3"
            >
              <p className="text-xs font-bold text-red-800">
                {locale === "ar" ? "سبب الإبلاغ عن المعدة" : "Reason for reporting this listing"}
              </p>
              <textarea
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-red-200 bg-white p-2.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
              >
                {t.common.submit}
              </button>
              {reportMsg && <p className="text-xs font-semibold text-[#14192D]">{reportMsg}</p>}
            </form>
          )}

          {/* Equipment Specifications */}
          <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-[#151D42]">{t.shop.specs}</h2>
            <dl className="divide-y divide-[#E4E1D8] text-sm">
              {Object.entries(equipment.specs ?? {}).map(([k, v]) => (
                <div key={k} className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="font-semibold text-[#5A6072] capitalize">{k.replace(/_/g, " ")}</dt>
                  <dd className="font-bold text-[#14192D] text-end">{String(v)}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Reviews */}
          <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#151D42]">{t.shop.reviews}</h2>
              <span className="inline-flex items-center gap-1 text-sm font-bold">
                <Star className="h-4 w-4 text-[#F59E0B] fill-[#F59E0B]" />
                {Number(equipment.rating_avg).toFixed(1)} ({equipment.rating_count})
              </span>
            </div>
            {initialReviews.length === 0 ? (
              <p className="text-sm text-[#5A6072]">
                {locale === "ar" ? "لا توجد تقييمات مكتوبة بعد." : "No written reviews yet."}
              </p>
            ) : (
              <div className="divide-y divide-[#E4E1D8]">
                {initialReviews.map((rev) => (
                  <div key={rev.id} className="py-3 space-y-1">
                    <span className="text-xs font-bold text-[#F59E0B]">{"★".repeat(rev.rating)}</span>
                    <p className="text-sm">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Availability Calendar & Server-Validated Booking Widget */}
        <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
          <form
            onSubmit={handleBook}
            className="rounded-2xl border border-[#E4E1D8] bg-white p-6 shadow-sm space-y-5"
          >
            <div className="flex items-baseline justify-between border-b border-[#E4E1D8] pb-4">
              <div>
                <span className="text-2xl font-extrabold text-[#1F2A5C]">
                  {formatEGP(equipment.daily_rate_piasters, locale)}
                </span>
                <span className="text-xs text-[#5A6072] ms-1">{t.rental.perDay}</span>
              </div>
              {equipment.hourly_rate_piasters && (
                <span className="text-xs font-semibold text-[#4B329B]">
                  {formatEGP(equipment.hourly_rate_piasters, locale)} {t.rental.perHour}
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#151D42]">
                <Calendar className="h-4 w-4 text-[#4B329B]" />
                <span>{t.rental.selectDates}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#5A6072] mb-1">
                    {t.rental.startDate}
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      if (e.target.value > endDate) setEndDate(e.target.value);
                    }}
                    required
                    className="w-full min-w-0 rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#5A6072] mb-1">
                    {t.rental.endDate}
                  </label>
                  <input
                    type="date"
                    min={startDate || todayStr}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                    className="w-full min-w-0 rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm font-semibold"
                  />
                </div>
              </div>

              <p className="text-[11px] text-[#5A6072]">
                {t.rental.minMaxDays}: {equipment.min_rental_days}–{equipment.max_rental_days}{" "}
                {t.rental.days}
              </p>

              {hasConflict && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs font-semibold text-red-700">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{t.rental.dateConflictError}</span>
                </div>
              )}
            </div>

            {/* Booked/Unavailable Calendar Dates */}
            <div className="rounded-xl bg-[#F7F6F2] p-3.5 space-y-1.5">
              <p className="text-xs font-bold text-[#14192D]">{t.rental.blockedDatesTitle}</p>
              {bookedRanges.length === 0 ? (
                <p className="text-xs text-emerald-700 font-medium">{t.rental.noBlockedDates}</p>
              ) : (
                <ul className="space-y-1 text-xs text-[#5A6072]">
                  {bookedRanges.map((r, idx) => (
                    <li key={idx} className="font-mono">
                      • {r.start_date} → {r.end_date}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Price Breakdown Preview (Server recalculates authoritatively) */}
            <div className="rounded-xl border border-[#E4E1D8] p-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#5A6072]">
                <span>
                  {t.rental.duration} ({days} {t.rental.days})
                </span>
                <span className="font-semibold text-[#14192D]">
                  {formatEGP(breakdown.rentalSubtotalPiasters, locale)}
                </span>
              </div>
              <div className="flex justify-between text-[#5A6072]">
                <span>
                  {t.rental.serviceFee} ({serviceFeePercent}%)
                </span>
                <span className="font-semibold text-[#14192D]">
                  {formatEGP(breakdown.serviceFeePiasters, locale)}
                </span>
              </div>
              <div className="flex justify-between text-[#5A6072]">
                <span>{t.rental.deposit}</span>
                <span className="font-semibold text-[#14192D]">
                  {formatEGP(breakdown.depositPiasters, locale)}
                </span>
              </div>
              <div className="border-t border-[#E4E1D8] pt-2 flex justify-between font-extrabold text-base text-[#1F2A5C]">
                <span>{t.rental.totalDue}</span>
                <span>{formatEGP(breakdown.totalPiasters, locale)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#151D42]">
                {t.cart.paymentMethod}
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as "cod" | "manual_transfer")}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-xs font-semibold"
              >
                <option value="cod">{t.cart.cod}</option>
                <option value="manual_transfer">{t.cart.manualTransfer}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151D42] mb-1">
                {locale === "ar" ? "ملاحظات للمالك / الاستلام" : "Pickup / Project Notes"}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] p-2.5 text-xs"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-[#5A6072] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                required
                className="mt-0.5 rounded accent-[#4B329B]"
              />
              <span>{t.rental.agreeTerms}</span>
            </label>

            {bookingResult && (
              <div
                className={`rounded-xl p-3 text-xs font-semibold ${
                  bookingResult.ok
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                <p>{bookingResult.message}</p>
                {bookingResult.ok && (
                  <Link href="/dashboard/rentals" className="underline font-bold mt-1 inline-block">
                    {t.dashboard.rentals}
                  </Link>
                )}
              </div>
            )}

            {!isAuthenticated ? (
              <Link
                href="/login"
                className="block w-full rounded-xl bg-[#1F2A5C] py-3.5 text-center text-sm font-bold text-white hover:bg-[#4B329B]"
              >
                {t.rental.ownerLoginRequired}
              </Link>
            ) : (
              <button
                type="submit"
                disabled={submitting || !equipment.is_available || hasConflict || !durationValid || !acceptedTerms}
                className="w-full rounded-xl bg-[#4B329B] py-3.5 text-sm font-bold text-white hover:bg-[#1F2A5C] disabled:opacity-45 disabled:cursor-not-allowed transition"
              >
                {submitting ? t.rental.submitting : t.rental.submitBooking}
              </button>
            )}
          </form>
        </aside>
      </div>
    </div>
  );
}
