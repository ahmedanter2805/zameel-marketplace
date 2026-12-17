"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { formatEGP } from "@/lib/money";

interface TrackedOrder {
  order_number: string;
  status: string;
  fulfillment_type: string;
  payment_method: string;
  payment_status: string;
  total_piasters: number;
  created_at: string;
}

function TrackOrderContent() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") ?? "");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/track?order=${encodeURIComponent(orderNumber.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <PackageSearch className="h-10 w-10 text-[#4B329B] mx-auto" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">
          {locale === "ar" ? "تتبع حالة الطلب" : "Track Your Order"}
        </h1>
        <p className="text-sm text-[#5A6072]">
          {locale === "ar"
            ? "أدخل رقم الطلب مثل ZML-261217-XXXXXX لعرض حالته الحالية."
            : "Enter your order number (e.g. ZML-261217-XXXXXX) to view live status."}
        </p>
      </div>

      <form onSubmit={handleTrack} className="flex gap-2">
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="ZML-..."
          className="flex-1 rounded-xl border border-[#E4E1D8] bg-white px-4 py-3 text-sm font-mono uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[#1F2A5C] px-6 py-3 text-sm font-bold text-white hover:bg-[#4B329B]"
        >
          {loading ? "..." : locale === "ar" ? "بحث" : "Track"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-semibold">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[#5A6072]">{locale === "ar" ? "رقم الطلب" : "Order Number"}</span>
            <span className="font-mono font-bold">{order.order_number}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A6072]">{locale === "ar" ? "الحالة" : "Status"}</span>
            <span className="rounded-full bg-[#E6DDFF] text-[#4B329B] px-3 py-0.5 font-bold uppercase text-xs">
              {order.status}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A6072]">{locale === "ar" ? "الإجمالي" : "Total"}</span>
            <span className="font-extrabold text-[#1F2A5C]">
              {formatEGP(order.total_piasters, locale)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
