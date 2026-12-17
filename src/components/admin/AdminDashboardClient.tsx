"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart3,
  CheckSquare,
  Download,
  FileText,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Wrench,
} from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { formatEGP } from "@/lib/money";
import type { Category } from "@/lib/types";

type AdminTab =
  | "overview"
  | "products"
  | "rentals"
  | "listings"
  | "orders"
  | "users"
  | "cms"
  | "reports";

interface AdminOverviewData {
  metrics: {
    totalUsers: number;
    verifiedUsers: number;
    totalProducts: number;
    totalOrders: number;
    activeBookings: number;
    pendingListings: number;
    totalRevenuePiasters: number;
    rentalRevenuePiasters: number;
  };
  profiles: Array<Record<string, unknown>>;
  products: Array<Record<string, unknown>>;
  categories: Category[];
  brands: Array<Record<string, unknown>>;
  orders: Array<Record<string, unknown>>;
  equipment: Array<Record<string, unknown>>;
  bookings: Array<Record<string, unknown>>;
  studentListings: Array<Record<string, unknown>>;
  policies: Array<Record<string, unknown>>;
  siteSettings: Array<Record<string, unknown>>;
  auditLogs: Array<Record<string, unknown>>;
}

export function AdminDashboardClient() {
  const { locale, t } = useLocale();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add Product State
  const [pSku, setPSku] = useState("");
  const [pNameEn, setPNameEn] = useState("");
  const [pNameAr, setPNameAr] = useState("");
  const [pPriceEgp, setPPriceEgp] = useState(150);
  const [pStock, setPStock] = useState(10);
  const [pCatId, setPCatId] = useState("");

  // Add Equipment State
  const [eqNameEn, setEqNameEn] = useState("");
  const [eqNameAr, setEqNameAr] = useState("");
  const [eqDescEn, setEqDescEn] = useState("");
  const [eqDescAr, setEqDescAr] = useState("");
  const [eqRateEgp, setEqRateEgp] = useState(200);
  const [eqDepositEgp, setEqDepositEgp] = useState(1000);
  const [eqCatId, setEqCatId] = useState("");

  // Announcement CMS State
  const [annTextEn, setAnnTextEn] = useState("");
  const [annTextAr, setAnnTextAr] = useState("");

  const fetchAdminOverview = async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Access denied or backend unavailable.");
    } else {
      setData(json);
      if (!pCatId && json.categories?.[0]?.id) setPCatId(json.categories[0].id);
      if (!eqCatId && json.categories?.[0]?.id) setEqCatId(json.categories[0].id);
      const ann = json.siteSettings?.find((s: Record<string, unknown>) => s.key === "announcement_bar");
      if (ann?.value) {
        setAnnTextEn(ann.value.text_en ?? "");
        setAnnTextAr(ann.value.text_ar ?? "");
      }
    }
  };

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchAdminOverview();
    } catch {
      setError("Network error loading admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await fetchAdminOverview();
      } catch {
        if (active) setError("Network error loading admin data.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku: pSku,
        name_en: pNameEn,
        name_ar: pNameAr,
        price_egp: pPriceEgp,
        stock_on_hand: pStock,
        category_id: pCatId,
        image_url: "https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg",
      }),
    });
    const json = await res.json();
    if (!res.ok) setFeedback(json.error ?? "Product creation failed.");
    else {
      setFeedback("Product created.");
      setPSku("");
      setPNameEn("");
      setPNameAr("");
      await load();
    }
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/rentals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_id: eqCatId,
        name_en: eqNameEn,
        name_ar: eqNameAr,
        description_en: eqDescEn,
        description_ar: eqDescAr,
        daily_rate_egp: eqRateEgp,
        deposit_egp: eqDepositEgp,
        image_url: "https://upload.wikimedia.org/wikipedia/commons/7/79/Tektronix_475A_oscilloscope.jpg",
      }),
    });
    const json = await res.json();
    if (!res.ok) setFeedback(json.error ?? "Equipment creation failed.");
    else {
      setFeedback("Platform equipment added.");
      setEqNameEn("");
      setEqNameAr("");
      await load();
    }
  };

  const handleReviewListing = async (listingId: string, decision: string) => {
    const res = await fetch("/api/admin/listings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listing_id: listingId, decision }),
    });
    const json = await res.json();
    setFeedback(res.ok ? `Listing updated to ${decision}.` : json.error ?? "Review failed.");
    if (res.ok) await load();
  };

  const handleOrderStatus = async (orderId: string, status: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId, status }),
    });
    if (res.ok) {
      setFeedback(`Order updated to ${status}.`);
      await load();
    }
  };

  const handleBookingStatus = async (bookingId: string, status: string) => {
    const res = await fetch(`/api/bookings/${bookingId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFeedback(`Booking updated to ${status}.`);
      await load();
    }
  };

  const handleUserUpdate = async (
    userId: string,
    updates: Record<string, string>
  ) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, ...updates }),
    });
    if (res.ok) {
      setFeedback("User updated.");
      await load();
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "setting",
        key: "announcement_bar",
        value: { enabled: true, text_en: annTextEn, text_ar: annTextAr, link_url: "/shop" },
      }),
    });
    if (res.ok) {
      setFeedback("Announcement bar updated.");
      await load();
    }
  };

  const tabs: Array<{ key: AdminTab; label: string; icon: React.ElementType }> = [
    { key: "overview", label: t.admin.overview, icon: LayoutDashboard },
    { key: "products", label: t.admin.products, icon: Package },
    { key: "rentals", label: t.admin.rentals, icon: Wrench },
    { key: "listings", label: t.admin.studentListings, icon: CheckSquare },
    { key: "orders", label: t.admin.orders, icon: ShoppingCart },
    { key: "users", label: t.admin.users, icon: Users },
    { key: "cms", label: t.admin.cms, icon: FileText },
    { key: "reports", label: t.admin.reports, icon: BarChart3 },
  ];

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-12 text-sm">{t.common.loading}</div>;
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 space-y-2 text-red-800">
          <h1 className="text-xl font-extrabold">{t.admin.title}</h1>
          <p className="text-sm font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">{t.admin.title}</h1>
        <a
          href="/api/admin/orders"
          className="inline-flex items-center gap-2 rounded-xl border border-[#E4E1D8] bg-white px-4 py-2 text-xs font-bold text-[#1F2A5C]"
        >
          <Download className="h-4 w-4" />
          <span>Export Orders CSV</span>
        </a>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                tab === item.key
                  ? "bg-[#1F2A5C] text-white"
                  : "border border-[#E4E1D8] bg-white text-[#14192D] hover:border-[#4B329B]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6">
        {tab === "overview" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl bg-[#F7F6F2] p-4">
              <p className="text-xs text-[#5A6072]">Total Users</p>
              <p className="text-2xl font-extrabold text-[#1F2A5C]">{data.metrics.totalUsers}</p>
              <p className="text-[11px] text-emerald-700 font-semibold">
                {data.metrics.verifiedUsers} verified
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] p-4">
              <p className="text-xs text-[#5A6072]">Products / Orders</p>
              <p className="text-2xl font-extrabold text-[#1F2A5C]">
                {data.metrics.totalProducts} / {data.metrics.totalOrders}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] p-4">
              <p className="text-xs text-[#5A6072]">Active Bookings / Pending Listings</p>
              <p className="text-2xl font-extrabold text-[#4B329B]">
                {data.metrics.activeBookings} / {data.metrics.pendingListings}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] p-4">
              <p className="text-xs text-[#5A6072]">Store + Rental Revenue</p>
              <p className="text-lg font-extrabold text-[#1F2A5C]">
                {formatEGP(
                  data.metrics.totalRevenuePiasters + data.metrics.rentalRevenuePiasters,
                  locale
                )}
              </p>
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="space-y-6">
            <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F7F6F2] p-4 rounded-xl">
              <h2 className="sm:col-span-3 font-extrabold text-sm">Add Store Product</h2>
              <input
                type="text"
                required
                value={pSku}
                onChange={(e) => setPSku(e.target.value)}
                placeholder="SKU (e.g. ZML-NEW-01)"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={pNameEn}
                onChange={(e) => setPNameEn(e.target.value)}
                placeholder="Name (English)"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={pNameAr}
                onChange={(e) => setPNameAr(e.target.value)}
                placeholder="الاسم بالعربية"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <select
                value={pCatId}
                onChange={(e) => setPCatId(e.target.value)}
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              >
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                value={pPriceEgp}
                onChange={(e) => setPPriceEgp(Number(e.target.value))}
                placeholder="Price (EGP)"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <input
                type="number"
                required
                value={pStock}
                onChange={(e) => setPStock(Number(e.target.value))}
                placeholder="Stock"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="sm:col-span-3 rounded-lg bg-[#1F2A5C] py-2 text-xs font-bold text-white"
              >
                Create Product
              </button>
            </form>

            <div className="space-y-2">
              {data.products.map((p) => (
                <div
                  key={String(p.id)}
                  className="rounded-xl border border-[#E4E1D8] p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold me-2">{String(p.sku)}</span>
                    <span className="font-bold">{String(p.name_en)}</span>
                  </div>
                  <span className="font-extrabold text-[#1F2A5C]">
                    {formatEGP(Number(p.price_piasters), locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "rentals" && (
          <div className="space-y-6">
            <form onSubmit={handleAddEquipment} className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F7F6F2] p-4 rounded-xl">
              <h2 className="sm:col-span-3 font-extrabold text-sm">Add Platform Rental Equipment</h2>
              <input
                type="text"
                required
                value={eqNameEn}
                onChange={(e) => setEqNameEn(e.target.value)}
                placeholder="Equipment Name (EN)"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={eqNameAr}
                onChange={(e) => setEqNameAr(e.target.value)}
                placeholder="اسم المعدة (AR)"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <select
                value={eqCatId}
                onChange={(e) => setEqCatId(e.target.value)}
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              >
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                value={eqRateEgp}
                onChange={(e) => setEqRateEgp(Number(e.target.value))}
                placeholder="Daily Rate (EGP)"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <input
                type="number"
                required
                value={eqDepositEgp}
                onChange={(e) => setEqDepositEgp(Number(e.target.value))}
                placeholder="Deposit (EGP)"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={eqDescEn}
                onChange={(e) => setEqDescEn(e.target.value)}
                placeholder="Description (EN)"
                className="rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={eqDescAr}
                onChange={(e) => setEqDescAr(e.target.value)}
                placeholder="الوصف (AR)"
                className="sm:col-span-2 rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#4B329B] py-2 text-xs font-bold text-white"
              >
                Add Equipment
              </button>
            </form>

            <h3 className="font-extrabold text-sm">All Rental Bookings</h3>
            <div className="space-y-2">
              {data.bookings.map((b) => (
                <div
                  key={String(b.id)}
                  className="rounded-xl border border-[#E4E1D8] p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold me-2">{String(b.booking_number)}</span>
                    <span>
                      {String(b.start_date)} → {String(b.end_date)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 font-bold uppercase">
                      {String(b.status)}
                    </span>
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) handleBookingStatus(String(b.id), e.target.value);
                      }}
                      className="rounded-lg border border-[#E4E1D8] px-2 py-1"
                    >
                      <option value="">Update Status...</option>
                      {["approved", "rejected", "confirmed", "active", "returned", "completed", "cancelled"].map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "listings" && (
          <div className="space-y-3">
            <h2 className="font-extrabold text-sm">Student Equipment Listing Queue</h2>
            {data.studentListings.map((l) => (
              <div
                key={String(l.id)}
                className="rounded-xl border border-[#E4E1D8] p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-sm">{String(l.title_en)} / {String(l.title_ar)}</p>
                  <p className="text-[#5A6072]">
                    {formatEGP(Number(l.daily_rate_piasters), locale)}/day • Status:{" "}
                    <strong>{String(l.review_status)}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleReviewListing(String(l.id), "approved")}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white"
                  >
                    Approve & Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReviewListing(String(l.id), "changes_requested")}
                    className="rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-white"
                  >
                    Request Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReviewListing(String(l.id), "rejected")}
                    className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "orders" && (
          <div className="space-y-2">
            {data.orders.map((o) => (
              <div
                key={String(o.id)}
                className="rounded-xl border border-[#E4E1D8] p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-mono font-bold me-2">{String(o.order_number)}</span>
                  <span>
                    {String(o.full_name)} • {formatEGP(Number(o.total_piasters), locale)}
                  </span>
                </div>
                <select
                  value={String(o.status)}
                  onChange={(e) => handleOrderStatus(String(o.id), e.target.value)}
                  className="rounded-lg border border-[#E4E1D8] px-2.5 py-1 font-bold"
                >
                  {[
                    "pending",
                    "confirmed",
                    "processing",
                    "ready_for_pickup",
                    "shipped",
                    "delivered",
                    "cancelled",
                    "refunded",
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === "users" && (
          <div className="space-y-2">
            {data.profiles.map((u) => (
              <div
                key={String(u.id)}
                className="rounded-xl border border-[#E4E1D8] p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold">{String(u.full_name)} ({String(u.email)})</p>
                  <p className="text-[#5A6072]">
                    Role: {String(u.role)} • Verification: {String(u.verification_status)} • Status:{" "}
                    {String(u.account_status)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleUserUpdate(String(u.id), { verification_status: "verified" })}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white"
                  >
                    Verify Student
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUserUpdate(String(u.id), {
                        account_status: u.account_status === "active" ? "suspended" : "active",
                      })
                    }
                    className="rounded-lg border border-red-200 px-2.5 py-1 font-bold text-red-700"
                  >
                    {u.account_status === "active" ? "Suspend" : "Reactivate"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "cms" && (
          <form onSubmit={handleSaveAnnouncement} className="space-y-4 max-w-2xl">
            <h2 className="font-extrabold text-sm">Announcement Bar Configuration</h2>
            <input
              type="text"
              value={annTextEn}
              onChange={(e) => setAnnTextEn(e.target.value)}
              placeholder="Announcement (English)"
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={annTextAr}
              onChange={(e) => setAnnTextAr(e.target.value)}
              placeholder="الإعلان (بالعربية)"
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#1F2A5C] px-5 py-2.5 text-xs font-bold text-white"
            >
              Save Announcement Bar
            </button>
          </form>
        )}

        {tab === "reports" && (
          <div className="space-y-4">
            <h2 className="font-extrabold text-sm">Recent Audit Trail & Platform Metrics</h2>
            <p className="text-xs text-[#5A6072]">
              Store Revenue: {formatEGP(data.metrics.totalRevenuePiasters, locale)} • Rental Revenue:{" "}
              {formatEGP(data.metrics.rentalRevenuePiasters, locale)}
            </p>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {data.auditLogs.map((log) => (
                <div key={String(log.id)} className="rounded-lg bg-[#F7F6F2] p-2.5 text-xs font-mono">
                  {String(log.created_at)} • {String(log.action)} • {String(log.entity_type)} (
                  {String(log.entity_id ?? "")})
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
