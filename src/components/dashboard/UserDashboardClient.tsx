"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  PlusCircle,
  ShieldCheck,
  User,
  Wrench,
} from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { createClient } from "@/lib/supabase/client";
import { formatEGP } from "@/lib/money";
import type { Category } from "@/lib/types";

type DashTab =
  | "overview"
  | "profile"
  | "orders"
  | "rentals"
  | "listings"
  | "requests"
  | "addresses"
  | "notifications"
  | "verification"
  | "support";

export function UserDashboardClient({
  initialTab = "overview",
  categories,
}: {
  initialTab?: DashTab;
  categories: Category[];
}) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const [tab, setTab] = useState<DashTab>(initialTab);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    profile: Record<string, unknown> | null;
    orders: Array<Record<string, unknown>>;
    myBookings: Array<Record<string, unknown>>;
    receivedRequests: Array<Record<string, unknown>>;
    listings: Array<Record<string, unknown>>;
    addresses: Array<Record<string, unknown>>;
    notifications: Array<Record<string, unknown>>;
    tickets: Array<Record<string, unknown>>;
  }>({
    profile: null,
    orders: [],
    myBookings: [],
    receivedRequests: [],
    listings: [],
    addresses: [],
    notifications: [],
    tickets: [],
  });

  // New Student Listing Form State
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [conditionStatus, setConditionStatus] = useState<"new" | "like_new" | "good" | "fair">("good");
  const [dailyRateEgp, setDailyRateEgp] = useState(120);
  const [depositEgp, setDepositEgp] = useState(500);
  const [pickupEn, setPickupEn] = useState("Innovation University Campus Hub");
  const [pickupAr, setPickupAr] = useState("حرم جامعة الابتكار");
  const [rulesEn, setRulesEn] = useState("");
  const [rulesAr, setRulesAr] = useState("");
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Address form
  const [addrLabel, setAddrLabel] = useState("Dorm / Campus");
  const [addrGov, setAddrGov] = useState("Cairo");
  const [addrCity, setAddrCity] = useState("New Cairo");
  const [addrStreet, setAddrStreet] = useState("");

  // Support ticket form
  const [supSubject, setSupSubject] = useState("");
  const [supMessage, setSupMessage] = useState("");

  const fetchDashboardPayload = async () => {
    const res = await fetch("/api/dashboard", { cache: "no-store" });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Unable to load dashboard.");
    } else {
      setData(json);
    }
  };

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchDashboardPayload();
    } catch {
      setError("Network error loading dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await fetchDashboardPayload();
      } catch {
        if (active) setError("Network error loading dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    else await fetch("/api/auth/demo", { method: "DELETE" });
    router.push("/");
    router.refresh();
  };

  const handleImageUpload = async (file: File, bucket: "listing-images" | "verification-docs") => {
    setActionMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", bucket);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      setActionMsg(json.error ?? "Upload failed.");
      return null;
    }
    if (bucket === "listing-images") {
      setUploadedUrls((prev) => [...prev, json.url]);
    }
    return json;
  };

  const handleListingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMsg(null);
    const res = await fetch("/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_id: categoryId,
        title_en: titleEn,
        title_ar: titleAr,
        description_en: descEn,
        description_ar: descAr,
        condition_status: conditionStatus,
        daily_rate_egp: Number(dailyRateEgp),
        deposit_egp: Number(depositEgp),
        pickup_location_en: pickupEn,
        pickup_location_ar: pickupAr,
        rental_rules_en: rulesEn,
        rental_rules_ar: rulesAr,
        image_urls: uploadedUrls,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setActionMsg(json.error ?? "Failed to submit listing.");
      return;
    }
    setActionMsg(
      locale === "ar"
        ? "تم إرسال الإعلان للمراجعة الإدارية! سيظهر للعامة فور الموافقة عليه."
        : "Listing submitted for admin review! It will become public once approved."
    );
    setTitleEn("");
    setTitleAr("");
    setDescEn("");
    setDescAr("");
    setUploadedUrls([]);
    await loadDashboard();
  };

  const handleBookingTransition = async (bookingId: string, nextStatus: string) => {
    setActionMsg(null);
    const res = await fetch(`/api/bookings/${bookingId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json();
    if (!res.ok) setActionMsg(json.error ?? "Status update failed.");
    else {
      setActionMsg(`Booking updated to ${nextStatus}.`);
      await loadDashboard();
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel,
        full_name: String(data.profile?.full_name ?? "Student"),
        phone: String(data.profile?.phone ?? "01000000000"),
        governorate: addrGov,
        city: addrCity,
        street_address: addrStreet,
      }),
    });
    if (res.ok) {
      setAddrStreet("");
      await loadDashboard();
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(data.profile?.full_name ?? "Student"),
        email: String(data.profile?.email ?? ""),
        phone: String(data.profile?.phone ?? ""),
        category: "general",
        subject: supSubject,
        message: supMessage,
      }),
    });
    if (res.ok) {
      setSupSubject("");
      setSupMessage("");
      setActionMsg(locale === "ar" ? "تم إرسال تذكرة الدعم." : "Support ticket submitted.");
      await loadDashboard();
    }
  };

  const navItems: Array<{ key: DashTab; label: string; icon: React.ElementType }> = [
    { key: "overview", label: t.dashboard.overview, icon: LayoutDashboard },
    { key: "profile", label: t.dashboard.profile, icon: User },
    { key: "orders", label: t.dashboard.orders, icon: Package },
    { key: "rentals", label: t.dashboard.rentals, icon: Wrench },
    { key: "listings", label: t.dashboard.listings, icon: PlusCircle },
    { key: "requests", label: t.dashboard.requestsReceived, icon: ClipboardList },
    { key: "addresses", label: t.dashboard.addresses, icon: MapPin },
    { key: "notifications", label: t.dashboard.notifications, icon: Bell },
    { key: "verification", label: t.dashboard.verification, icon: ShieldCheck },
    { key: "support", label: t.dashboard.support, icon: AlertCircle },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">
            {t.dashboard.title}
          </h1>
          {data.profile && (
            <p className="text-sm text-[#5A6072]">
              {String(data.profile.full_name)} • {String(data.profile.email)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/wishlist"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E1D8] bg-white px-3.5 py-2 text-xs font-bold"
          >
            <Heart className="h-4 w-4 text-[#FF6B4A]" />
            <span>{t.dashboard.wishlist}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F2A5C] px-3.5 py-2 text-xs font-bold text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>{t.auth.logout}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-[#5B4100]">
          {error}
        </div>
      )}

      {actionMsg && (
        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          {actionMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 rounded-2xl border border-[#E4E1D8] bg-white p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                  tab === item.key
                    ? "bg-[#1F2A5C] text-white"
                    : "text-[#14192D] hover:bg-[#F7F6F2]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-6">
          {loading ? (
            <p className="text-sm text-[#5A6072]">{t.common.loading}</p>
          ) : (
            <>
              {tab === "overview" && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="rounded-xl bg-[#F7F6F2] p-4">
                    <p className="text-xs text-[#5A6072]">{t.dashboard.orders}</p>
                    <p className="text-2xl font-extrabold text-[#1F2A5C] mt-1">
                      {data.orders.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F7F6F2] p-4">
                    <p className="text-xs text-[#5A6072]">{t.dashboard.rentals}</p>
                    <p className="text-2xl font-extrabold text-[#4B329B] mt-1">
                      {data.myBookings.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F7F6F2] p-4">
                    <p className="text-xs text-[#5A6072]">{t.dashboard.listings}</p>
                    <p className="text-2xl font-extrabold text-[#FF6B4A] mt-1">
                      {data.listings.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F7F6F2] p-4">
                    <p className="text-xs text-[#5A6072]">{t.dashboard.verification}</p>
                    <p className="text-sm font-extrabold text-emerald-700 mt-2 uppercase">
                      {String(data.profile?.verification_status ?? "pending")}
                    </p>
                  </div>
                </div>
              )}

              {tab === "profile" && data.profile && (
                <div className="space-y-3 text-sm">
                  <h2 className="text-lg font-extrabold text-[#151D42]">{t.dashboard.profile}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F7F6F2] p-3">
                      <span className="text-xs text-[#5A6072]">{t.auth.fullName}</span>
                      <p className="font-bold">{String(data.profile.full_name)}</p>
                    </div>
                    <div className="rounded-xl bg-[#F7F6F2] p-3">
                      <span className="text-xs text-[#5A6072]">{t.auth.email}</span>
                      <p className="font-bold">{String(data.profile.email)}</p>
                    </div>
                    <div className="rounded-xl bg-[#F7F6F2] p-3">
                      <span className="text-xs text-[#5A6072]">{t.auth.phone}</span>
                      <p className="font-bold">{String(data.profile.phone ?? "—")}</p>
                    </div>
                    <div className="rounded-xl bg-[#F7F6F2] p-3">
                      <span className="text-xs text-[#5A6072]">{t.auth.studentId}</span>
                      <p className="font-bold">{String(data.profile.student_id ?? "—")}</p>
                    </div>
                  </div>
                </div>
              )}

              {tab === "orders" && (
                <div className="space-y-4">
                  <h2 className="text-lg font-extrabold text-[#151D42]">{t.dashboard.orders}</h2>
                  {data.orders.length === 0 ? (
                    <p className="text-sm text-[#5A6072]">No orders yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {data.orders.map((ord) => (
                        <div
                          key={String(ord.id)}
                          className="rounded-xl border border-[#E4E1D8] p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                        >
                          <div>
                            <p className="font-mono font-bold text-[#1F2A5C]">
                              {String(ord.order_number)}
                            </p>
                            <p className="text-xs text-[#5A6072]">
                              {new Date(String(ord.created_at)).toLocaleDateString()} •{" "}
                              {String(ord.payment_method)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="rounded-full bg-[#E6DDFF] text-[#4B329B] px-3 py-0.5 text-xs font-bold uppercase">
                              {String(ord.status)}
                            </span>
                            <span className="font-extrabold">
                              {formatEGP(Number(ord.total_piasters), locale)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "rentals" && (
                <div className="space-y-4">
                  <h2 className="text-lg font-extrabold text-[#151D42]">{t.dashboard.rentals}</h2>
                  {data.myBookings.length === 0 ? (
                    <p className="text-sm text-[#5A6072]">No rental bookings yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {data.myBookings.map((b) => (
                        <div
                          key={String(b.id)}
                          className="rounded-xl border border-[#E4E1D8] p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                        >
                          <div>
                            <p className="font-mono font-bold text-[#4B329B]">
                              {String(b.booking_number)}
                            </p>
                            <p className="text-xs text-[#5A6072]">
                              {String(b.start_date)} → {String(b.end_date)} ({String(b.rental_days)}{" "}
                              {t.rental.days})
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#F7F6F2] border px-2.5 py-0.5 text-xs font-bold uppercase">
                              {String(b.status)}
                            </span>
                            <span className="font-extrabold">
                              {formatEGP(Number(b.total_piasters), locale)}
                            </span>
                            {["pending", "approved"].includes(String(b.status)) && (
                              <button
                                type="button"
                                onClick={() => handleBookingTransition(String(b.id), "cancelled")}
                                className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-bold text-red-600"
                              >
                                {t.common.cancel}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "listings" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#151D42] mb-3">
                      {t.dashboard.listings}
                    </h2>
                    {data.listings.length === 0 ? (
                      <p className="text-sm text-[#5A6072]">
                        {locale === "ar"
                          ? "لم تقم بإضافة أي معدات بعد."
                          : "You have not submitted any equipment listings yet."}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {data.listings.map((l) => (
                          <div
                            key={String(l.id)}
                            className="rounded-xl border border-[#E4E1D8] p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                          >
                            <div>
                              <p className="font-bold">
                                {locale === "ar" ? String(l.title_ar) : String(l.title_en)}
                              </p>
                              <p className="text-xs text-[#5A6072]">
                                {formatEGP(Number(l.daily_rate_piasters), locale)} / day
                              </p>
                              {Boolean(l.admin_feedback) && (
                                <p className="text-xs text-[#FF6B4A] mt-1">
                                  Admin note: {String(l.admin_feedback)}
                                </p>
                              )}
                            </div>
                            <span className="rounded-full bg-[#E6DDFF] text-[#4B329B] px-3 py-1 text-xs font-bold uppercase">
                              {String(l.review_status)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit New Student Equipment Listing */}
                  <form
                    onSubmit={handleListingSubmit}
                    className="border-t border-[#E4E1D8] pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <h3 className="sm:col-span-2 text-base font-extrabold text-[#151D42]">
                      {t.dashboard.submitListing}
                    </h3>
                    <div>
                      <label className="block text-xs font-bold mb-1">Title (English)</label>
                      <input
                        type="text"
                        required
                        value={titleEn}
                        onChange={(e) => setTitleEn(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">عنوان المعدة (بالعربية)</label>
                      <input
                        type="text"
                        required
                        value={titleAr}
                        onChange={(e) => setTitleAr(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.shop.category}</label>
                      <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {locale === "ar" ? c.name_ar : c.name_en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.rental.condition}</label>
                      <select
                        value={conditionStatus}
                        onChange={(e) => setConditionStatus(e.target.value as typeof conditionStatus)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      >
                        <option value="new">New</option>
                        <option value="like_new">Like New</option>
                        <option value="good">Good</option>
                        <option value="fair">Fair</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Daily Rate (EGP)</label>
                      <input
                        type="number"
                        min={10}
                        required
                        value={dailyRateEgp}
                        onChange={(e) => setDailyRateEgp(Number(e.target.value))}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Refundable Deposit (EGP)</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={depositEgp}
                        onChange={(e) => setDepositEgp(Number(e.target.value))}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Pickup Location (EN)</label>
                      <input
                        type="text"
                        required
                        value={pickupEn}
                        onChange={(e) => setPickupEn(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">مكان الاستلام (AR)</label>
                      <input
                        type="text"
                        required
                        value={pickupAr}
                        onChange={(e) => setPickupAr(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold mb-1">Description (EN)</label>
                      <textarea
                        rows={2}
                        required
                        value={descEn}
                        onChange={(e) => setDescEn(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] p-2.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold mb-1">الوصف (AR)</label>
                      <textarea
                        rows={2}
                        required
                        value={descAr}
                        onChange={(e) => setDescAr(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Rental Rules (EN)</label>
                      <input
                        type="text"
                        value={rulesEn}
                        onChange={(e) => setRulesEn(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">شروط الإيجار (AR)</label>
                      <input
                        type="text"
                        value={rulesAr}
                        onChange={(e) => setRulesAr(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold mb-1">
                        Upload Equipment Photos (JPG/PNG/WebP, max 5MB)
                      </label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) await handleImageUpload(f, "listing-images");
                        }}
                        className="text-xs"
                      />
                      {uploadedUrls.length > 0 && (
                        <p className="text-xs text-emerald-700 mt-1">
                          {uploadedUrls.length} image(s) uploaded.
                        </p>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="sm:col-span-2 rounded-xl bg-[#FF6B4A] py-3 text-sm font-bold text-white hover:opacity-90"
                    >
                      {t.dashboard.submitListing}
                    </button>
                  </form>
                </div>
              )}

              {tab === "requests" && (
                <div className="space-y-4">
                  <h2 className="text-lg font-extrabold text-[#151D42]">
                    {t.dashboard.requestsReceived}
                  </h2>
                  {data.receivedRequests.length === 0 ? (
                    <p className="text-sm text-[#5A6072]">No incoming rental requests yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {data.receivedRequests.map((req) => (
                        <div
                          key={String(req.id)}
                          className="rounded-xl border border-[#E4E1D8] p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                        >
                          <div>
                            <p className="font-mono font-bold">{String(req.booking_number)}</p>
                            <p className="text-xs text-[#5A6072]">
                              {String(req.start_date)} → {String(req.end_date)} •{" "}
                              {formatEGP(Number(req.total_piasters), locale)}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 text-xs font-bold uppercase">
                              {String(req.status)}
                            </span>
                            {req.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleBookingTransition(String(req.id), "approved")}
                                  className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleBookingTransition(String(req.id), "rejected")}
                                  className="rounded-lg bg-red-600 px-3 py-1 text-xs font-bold text-white"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {req.status === "confirmed" && (
                              <button
                                type="button"
                                onClick={() => handleBookingTransition(String(req.id), "active")}
                                className="rounded-lg bg-[#1F2A5C] px-3 py-1 text-xs font-bold text-white"
                              >
                                Mark Handed Over
                              </button>
                            )}
                            {req.status === "active" && (
                              <button
                                type="button"
                                onClick={() => handleBookingTransition(String(req.id), "returned")}
                                className="rounded-lg bg-[#4B329B] px-3 py-1 text-xs font-bold text-white"
                              >
                                Mark Returned
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "addresses" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-extrabold text-[#151D42]">{t.dashboard.addresses}</h2>
                  <div className="space-y-2">
                    {data.addresses.map((a) => (
                      <div key={String(a.id)} className="rounded-xl border border-[#E4E1D8] p-3 text-sm">
                        <p className="font-bold">{String(a.label)}</p>
                        <p className="text-xs text-[#5A6072]">
                          {String(a.governorate)}, {String(a.city)} — {String(a.street_address)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSaveAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <input
                      type="text"
                      required
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label"
                      className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={addrGov}
                      onChange={(e) => setAddrGov(e.target.value)}
                      placeholder="Governorate"
                      className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      placeholder="Detailed street / dorm address"
                      className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 rounded-xl bg-[#1F2A5C] py-2.5 text-xs font-bold text-white"
                    >
                      Save Address
                    </button>
                  </form>
                </div>
              )}

              {tab === "notifications" && (
                <div className="space-y-3">
                  <h2 className="text-lg font-extrabold text-[#151D42]">
                    {t.dashboard.notifications}
                  </h2>
                  {data.notifications.length === 0 ? (
                    <p className="text-sm text-[#5A6072]">No notifications yet.</p>
                  ) : (
                    data.notifications.map((n) => (
                      <div key={String(n.id)} className="rounded-xl border border-[#E4E1D8] p-3.5 text-sm">
                        <p className="font-bold">
                          {locale === "ar" ? String(n.title_ar) : String(n.title_en)}
                        </p>
                        <p className="text-xs text-[#5A6072] mt-0.5">
                          {locale === "ar" ? String(n.body_ar) : String(n.body_en)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === "verification" && (
                <div className="space-y-4">
                  <h2 className="text-lg font-extrabold text-[#151D42]">
                    {t.dashboard.verification}
                  </h2>
                  <div className="rounded-xl bg-[#F7F6F2] p-4 flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#4B329B]" />
                    <span className="text-sm font-bold uppercase">
                      Status: {String(data.profile?.verification_status ?? "pending")}
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-2">
                      Upload University ID Card (Private — visible only to you and Zameel admins)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const uploaded = await handleImageUpload(f, "verification-docs");
                          if (uploaded) {
                            setActionMsg("Verification document uploaded for admin review.");
                          }
                        }
                      }}
                      className="text-xs"
                    />
                  </div>
                </div>
              )}

              {tab === "support" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-extrabold text-[#151D42]">{t.dashboard.support}</h2>
                  <form onSubmit={handleSupportSubmit} className="space-y-3">
                    <input
                      type="text"
                      required
                      value={supSubject}
                      onChange={(e) => setSupSubject(e.target.value)}
                      placeholder="Subject"
                      className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      required
                      value={supMessage}
                      onChange={(e) => setSupMessage(e.target.value)}
                      placeholder="Describe your issue or dispute..."
                      className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] p-3 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1F2A5C] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      Submit Support Request
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
