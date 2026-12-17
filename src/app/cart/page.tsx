"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { formatEGP } from "@/lib/money";
import { pickLocalized } from "@/lib/i18n";

export default function CartPage() {
  const { locale, t } = useLocale();
  const { cart, subtotalPiasters, updateCartQty, removeFromCart } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount_piasters: number;
  } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal_piasters: subtotalPiasters }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedCoupon(null);
      setCouponMsg(data.error ?? "Invalid coupon.");
      return;
    }
    setAppliedCoupon({ code: data.code, discount_piasters: data.discount_piasters });
    setCouponMsg(
      locale === "ar"
        ? `تم تطبيق الكود ${data.code} بنجاح!`
        : `Coupon ${data.code} applied!`
    );
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-[#E6DDFF] text-[#4B329B] flex items-center justify-center">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#151D42]">{t.cart.emptyTitle}</h1>
        <p className="text-sm text-[#5A6072]">{t.cart.emptyDesc}</p>
        <Link
          href="/shop"
          className="inline-block rounded-xl bg-[#1F2A5C] px-6 py-3 text-sm font-bold text-white hover:bg-[#4B329B]"
        >
          {t.cart.goShop}
        </Link>
      </div>
    );
  }

  const discount = appliedCoupon?.discount_piasters ?? 0;
  const estimatedTotal = Math.max(0, subtotalPiasters - discount);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">{t.cart.title}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-3">
          {cart.map((item) => {
            const name = pickLocalized(
              item.product as unknown as Record<string, unknown>,
              "name",
              locale
            );
            const img = item.product.images?.[0]?.url ?? "https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg";
            const unitPrice = item.variant?.price_piasters ?? item.product.price_piasters;

            return (
              <div
                key={`${item.product_id}-${item.variant_id ?? "base"}`}
                className="rounded-2xl border border-[#E4E1D8] bg-white p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <div className="relative h-20 w-24 rounded-xl bg-[#F7F6F2] shrink-0">
                  <Image src={img} alt={name} fill className="object-contain p-2" />
                </div>

                <div className="flex-1 space-y-1">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="font-bold text-sm sm:text-base text-[#14192D] hover:text-[#4B329B]"
                  >
                    {name}
                  </Link>
                  {item.variant && (
                    <p className="text-xs text-[#5A6072]">
                      {locale === "ar" ? item.variant.title_ar : item.variant.title_en}
                    </p>
                  )}
                  <p className="text-sm font-extrabold text-[#1F2A5C]">
                    {formatEGP(unitPrice, locale)}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="inline-flex items-center rounded-xl border border-[#E4E1D8]">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQty(item.product_id, item.variant_id, item.quantity - 1)
                      }
                      className="p-2 hover:bg-[#F7F6F2]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQty(item.product_id, item.variant_id, item.quantity + 1)
                      }
                      className="p-2 hover:bg-[#F7F6F2]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.product_id, item.variant_id)}
                    aria-label={t.cart.remove}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="lg:col-span-4 rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-5">
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label className="text-xs font-bold text-[#151D42] flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-[#4B329B]" />
              <span>{t.cart.couponPlaceholder}</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="ZAMEEL10"
                className="flex-1 rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-xs uppercase font-bold"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#4B329B] px-4 py-2 text-xs font-bold text-white"
              >
                {t.cart.applyCoupon}
              </button>
            </div>
            {couponMsg && <p className="text-xs font-semibold text-[#4B329B]">{couponMsg}</p>}
          </form>

          <div className="border-t border-[#E4E1D8] pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#5A6072]">{t.cart.subtotal}</span>
              <span className="font-bold">{formatEGP(subtotalPiasters, locale)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t.cart.discount}</span>
                <span className="font-bold">-{formatEGP(discount, locale)}</span>
              </div>
            )}
            <div className="border-t border-[#E4E1D8] pt-2.5 flex justify-between text-base font-extrabold text-[#1F2A5C]">
              <span>{t.cart.total}</span>
              <span>{formatEGP(estimatedTotal, locale)}</span>
            </div>
            <p className="text-[11px] text-[#5A6072]">
              {locale === "ar"
                ? "تُحسب رسوم التوصيل النهائية أو الاستلام المجاني عند إتمام الطلب."
                : "Final delivery fee (or free campus pickup) is calculated at checkout."}
            </p>
          </div>

          <Link
            href={
              appliedCoupon
                ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                : "/checkout"
            }
            className="block w-full rounded-xl bg-[#1F2A5C] py-3.5 text-center text-sm font-bold text-white hover:bg-[#4B329B]"
          >
            {t.cart.proceedCheckout}
          </Link>
        </aside>
      </div>
    </div>
  );
}
