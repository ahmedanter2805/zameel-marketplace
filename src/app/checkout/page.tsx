"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ShieldCheck } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { calculateDeliveryFee, formatEGP } from "@/lib/money";
import type { University } from "@/lib/types";

function CheckoutContent() {
  const { locale, t } = useLocale();
  const { cart, subtotalPiasters, isAuthenticated, clearCartLocal } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [universities, setUniversities] = useState<University[]>([]);
  const [fulfillmentType, setFulfillmentType] = useState<"delivery" | "campus_pickup">("delivery");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "manual_transfer" | "online_pending">("cod");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [governorate, setGovernorate] = useState("Cairo");
  const [city, setCity] = useState("New Cairo");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [couponCode, setCouponCode] = useState(searchParams.get("coupon") ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/universities")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.universities)) setUniversities(d.universities);
      })
      .catch(() => {});
  }, []);

  const deliveryFee = calculateDeliveryFee({
    fulfillmentType,
    subtotalPiasters,
    governorate,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isAuthenticated) {
      setError(
        locale === "ar"
          ? "يرجى تسجيل الدخول لإتمام الطلب بأمان."
          : "Please sign in to place an order securely."
      );
      return;
    }
    if (paymentMethod === "online_pending") {
      setError(t.cart.onlinePendingNote);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillment_type: fulfillmentType,
          payment_method: paymentMethod,
          full_name: fullName,
          phone,
          email,
          university_id: universityId || null,
          governorate,
          city,
          delivery_address: deliveryAddress,
          order_notes: orderNotes || null,
          coupon_code: couponCode || null,
          idempotency_key: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          items_fallback: cart.map((i) => ({
            product_id: i.product_id,
            variant_id: i.variant_id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to place order.");
      } else {
        clearCartLocal();
        router.push(`/order-confirmation/${encodeURIComponent(data.order_number)}`);
      }
    } catch {
      setError("Network error while submitting order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#151D42]">{t.cart.emptyTitle}</h1>
        <Link href="/shop" className="inline-block rounded-xl bg-[#1F2A5C] px-6 py-3 text-sm font-bold text-white">
          {t.cart.goShop}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">{t.cart.checkoutTitle}</h1>

      {!isAuthenticated && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#5B4100]">
          <span>
            {locale === "ar"
              ? "سجّل الدخول لحفظ طلبك وتتبع حالة الشحن بأمان."
              : "Sign in to place a verified order and track delivery status."}
          </span>
          <Link href="/login" className="rounded-xl bg-[#1F2A5C] px-4 py-2 text-xs font-bold text-white">
            {t.nav.login}
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.fullName}</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.phone}</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01000000000"
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.email}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.university}</label>
              <select
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
              >
                <option value="">{locale === "ar" ? "اختر الجامعة" : "Select University"}</option>
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {locale === "ar" ? u.name_ar : u.name_en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                {locale === "ar" ? "المحافظة" : "Governorate"}
              </label>
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
              >
                <option value="Cairo">{locale === "ar" ? "القاهرة" : "Cairo"}</option>
                <option value="Giza">{locale === "ar" ? "الجيزة" : "Giza"}</option>
                <option value="Alexandria">{locale === "ar" ? "الإسكندرية" : "Alexandria"}</option>
                <option value="Dakahlia">{locale === "ar" ? "الدقهلية" : "Dakahlia"}</option>
                <option value="Other">{locale === "ar" ? "محافظة أخرى" : "Other Governorate"}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                {locale === "ar" ? "المدينة / الحي" : "City / District"}
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              {locale === "ar" ? "العنوان التفصيلي" : "Detailed Delivery Address"}
            </label>
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            />
          </div>

          {/* Fulfillment & Payment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold mb-1.5">{t.cart.fulfillment}</label>
              <select
                value={fulfillmentType}
                onChange={(e) => setFulfillmentType(e.target.value as typeof fulfillmentType)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm font-semibold"
              >
                <option value="delivery">{t.cart.delivery}</option>
                <option value="campus_pickup">{t.cart.campusPickup}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">{t.cart.paymentMethod}</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm font-semibold"
              >
                <option value="cod">{t.cart.cod}</option>
                <option value="manual_transfer">{t.cart.manualTransfer}</option>
                <option value="online_pending">{t.cart.onlinePending}</option>
              </select>
            </div>
          </div>

          {paymentMethod === "online_pending" && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-[#5B4100] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{t.cart.onlinePendingNote}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">
              {locale === "ar" ? "كود الخصم (اختياري)" : "Coupon Code (Optional)"}
            </label>
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm uppercase font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              {locale === "ar" ? "ملاحظات الطلب" : "Order Notes"}
            </label>
            <textarea
              rows={2}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] p-3 text-sm"
            />
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-4">
          <h2 className="font-extrabold text-lg text-[#151D42]">
            {locale === "ar" ? "ملخص الطلب" : "Order Summary"}
          </h2>
          <div className="divide-y divide-[#E4E1D8] text-sm">
            {cart.map((item) => (
              <div
                key={`${item.product_id}-${item.variant_id ?? "base"}`}
                className="py-2 flex justify-between gap-3"
              >
                <span className="truncate">
                  {locale === "ar" ? item.product.name_ar : item.product.name_en} × {item.quantity}
                </span>
                <span className="font-bold shrink-0">
                  {formatEGP(
                    (item.variant?.price_piasters ?? item.product.price_piasters) * item.quantity,
                    locale
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E4E1D8] pt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#5A6072]">{t.cart.subtotal}</span>
              <span className="font-bold">{formatEGP(subtotalPiasters, locale)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A6072]">{t.cart.deliveryFee}</span>
              <span className="font-bold">{formatEGP(deliveryFee, locale)}</span>
            </div>
            <div className="border-t border-[#E4E1D8] pt-2 flex justify-between text-base font-extrabold text-[#1F2A5C]">
              <span>{t.cart.total}</span>
              <span>{formatEGP(subtotalPiasters + deliveryFee, locale)}</span>
            </div>
          </div>

          <p className="text-[11px] text-[#5A6072] flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              {locale === "ar"
                ? "يتم التحقق من الأسعار والكميات والكوبون على الخادم قبل إنشاء الطلب."
                : "Prices, stock, and coupons are verified on the server before order creation."}
            </span>
          </p>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#1F2A5C] py-3.5 text-sm font-bold text-white hover:bg-[#4B329B] disabled:opacity-50"
          >
            {submitting ? t.cart.placingOrder : t.cart.placeOrder}
          </button>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
