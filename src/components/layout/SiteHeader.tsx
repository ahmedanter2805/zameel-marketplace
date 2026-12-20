"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Globe,
  Heart,
  LayoutDashboard,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import type { Category } from "@/lib/types";
import { pickLocalized } from "@/lib/i18n";

interface SiteHeaderProps {
  categories: Category[];
  announcement: {
    enabled: boolean;
    text_en: string;
    text_ar: string;
    link_url?: string;
  };
  userEmail: string | null;
  userRole: string | null;
  isLiveBackend: boolean;
}

interface SearchSuggestion {
  type: "product" | "equipment" | "category";
  slug: string;
  title_en: string;
  title_ar: string;
  subtitle?: string;
}

export function SiteHeader({
  categories,
  announcement,
  userEmail,
  userRole,
  isLiveBackend: _isLiveBackend,
}: SiteHeaderProps) {
  void _isLiveBackend;
  const { locale, t, toggleLocale } = useLocale();
  const { cartCount, wishlist } = useStore();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const catMenuRef = useRef<HTMLDivElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const rootCategories = categories.filter((c) => !c.parent_id);

  useEffect(() => {
    if (!catMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setCatMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCatMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [catMenuOpen]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=6`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions ?? []);
        }
      } catch {
        // ignore
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setShowSuggestions(false);
    try {
      const prev = JSON.parse(localStorage.getItem("zameel_recent_searches") ?? "[]") as string[];
      const next = [q, ...prev.filter((x) => x !== q)].slice(0, 5);
      localStorage.setItem("zameel_recent_searches", JSON.stringify(next));
    } catch {
      // ignore
    }
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[#E4E1D8] bg-white/95 backdrop-blur-md">
      {/* A. Configurable Announcement Bar */}
      {announcement.enabled && (
        <div className="bg-[#1F2A5C] text-white text-xs sm:text-sm">
          <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between gap-4">
            <Link
              href={announcement.link_url ?? "/shop"}
              className="flex-1 text-center font-medium hover:text-[#FFC857] transition-colors"
            >
              {locale === "ar"
                ? announcement.text_ar.replace(/\s*وجامعة القاهرة/g, "")
                : announcement.text_en}
            </Link>
            <button
              type="button"
              onClick={toggleLocale}
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold hover:bg-white/20 transition"
            >
              <Globe className="h-3.5 w-3.5 text-[#FFC857]" />
              {t.nav.language}
            </button>
          </div>
        </div>
      )}

      {/* Main Header Row */}
      <div className="mx-auto max-w-7xl px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-3 md:gap-6">
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="lg:hidden rounded-lg p-1.5 sm:p-2 text-[#14192D] hover:bg-[#F7F6F2] shrink-0"
          aria-label="Open Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Zameel Brand Mark */}
        <Link href="/" className="flex items-center gap-2 shrink-0 min-w-0">
          <Image
            src="/images/zameel-logo.png"
            alt="Zameel Logo"
            width={42}
            height={42}
            className="rounded-full shadow-sm h-9 w-9 sm:h-[42px] sm:w-[42px]"
            priority
          />
          <div className="leading-tight">
            <div className="flex items-center gap-1">
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#1F2A5C]">
                ZAMEEL
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#4B329B]">| زميل</span>
            </div>
            <p className="hidden sm:block text-[11px] text-[#5A6072] font-medium">
              {t.brand.tagline}
            </p>
          </div>
        </Link>

        {/* Global Search Bar */}
        <div className="relative flex-1 hidden md:block max-w-xl">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val.trim().length < 2) setSuggestions([]);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] py-2.5 ps-4 pe-11 text-sm text-[#14192D] placeholder:text-[#5A6072] focus:border-[#4B329B] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label={t.common.search}
              className="absolute inset-y-1.5 end-1.5 rounded-lg bg-[#1F2A5C] px-3 text-white hover:bg-[#4B329B] transition-colors flex items-center justify-center"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full mt-1.5 w-full rounded-xl border border-[#E4E1D8] bg-white shadow-xl py-2 z-50">
              {suggestions.map((item) => {
                const href =
                  item.type === "product"
                    ? `/product/${item.slug}`
                    : item.type === "equipment"
                    ? `/rentals/${item.slug}`
                    : `/category/${item.slug}`;
                return (
                  <Link
                    key={`${item.type}-${item.slug}`}
                    href={href}
                    className="flex items-center justify-between px-4 py-2 text-sm hover:bg-[#F7F6F2]"
                  >
                    <span className="font-medium text-[#14192D]">
                      {locale === "ar" ? item.title_ar : item.title_en}
                    </span>
                    <span className="text-[11px] uppercase tracking-wide rounded-full bg-[#E6DDFF] text-[#4B329B] px-2 py-0.5 font-semibold">
                      {item.type}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Icons */}
        <div className="ms-auto flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E1D8] px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-semibold text-[#1F2A5C] hover:bg-[#F7F6F2] transition"
            aria-label="Switch Language"
          >
            <Globe className="h-4 w-4 text-[#4B329B]" />
            <span>{t.nav.language}</span>
          </button>

          {userEmail && (
            <Link
              href="/notifications"
              className="hidden sm:inline-flex rounded-lg p-2 text-[#14192D] hover:bg-[#F7F6F2]"
              aria-label={t.dashboard.notifications}
            >
              <Bell className="h-5 w-5" />
            </Link>
          )}

          <Link
            href="/wishlist"
            className="relative inline-flex items-center gap-1 rounded-lg p-2 text-[#14192D] hover:bg-[#F7F6F2]"
            aria-label={t.nav.wishlist}
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -end-0.5 h-4 min-w-4 rounded-full bg-[#FF6B4A] px-1 text-[10px] font-bold text-white flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-xl bg-[#F7F6F2] border border-[#E4E1D8] px-3 py-2 text-sm font-semibold text-[#1F2A5C] hover:border-[#4B329B]"
          >
            <ShoppingCart className="h-4 w-4 text-[#4B329B]" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="h-5 min-w-5 rounded-full bg-[#1F2A5C] px-1.5 text-[11px] font-bold text-[#FFC857] flex items-center justify-center">
              {cartCount}
            </span>
          </Link>

          {userEmail ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F2A5C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#4B329B] transition"
              >
                <LayoutDashboard className="h-4 w-4 text-[#FFC857]" />
                <span>{t.nav.dashboard}</span>
              </Link>
              {(userRole === "admin" || userRole === "moderator") && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FF6B4A] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{t.nav.admin}</span>
                </Link>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#1F2A5C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4B329B] transition"
            >
              <User className="h-4 w-4 text-[#FFC857]" />
              <span>{t.nav.login}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Desktop Navigation Bar */}
      <nav className="hidden lg:block border-t border-[#E4E1D8] bg-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 flex items-center justify-between text-sm font-semibold text-[#14192D]">
          <div className="flex items-center gap-6">
            {/* Categories Mega Dropdown */}
            <div ref={catMenuRef} className="relative">
              <button
                type="button"
                aria-expanded={catMenuOpen}
                onClick={() => setCatMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 py-2.5 text-[#1F2A5C] hover:text-[#4B329B] transition-colors"
              >
                <span>{t.nav.categories}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    catMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {catMenuOpen && (
                <div className="absolute top-full start-0 w-[min(680px,calc(100vw-2rem))] max-h-[70vh] overflow-y-auto rounded-b-2xl border border-[#E4E1D8] bg-white p-5 shadow-2xl grid grid-cols-2 md:grid-cols-3 gap-2.5 z-50">
                  {rootCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/category/${cat.slug}`}
                      onClick={() => setCatMenuOpen(false)}
                      className="rounded-lg p-2 hover:bg-[#F7F6F2] transition flex items-center gap-2.5 min-w-0"
                    >
                      <Image
                        src={cat.image_url ?? "https://upload.wikimedia.org/wikipedia/commons/a/ac/Resistor.JPG"}
                        alt={pickLocalized(cat as unknown as Record<string, unknown>, "name", locale)}
                        width={32}
                        height={32}
                        className="rounded-md border border-[#E4E1D8] object-cover h-8 w-8 shrink-0"
                      />
                      <span className="text-xs font-semibold text-[#14192D] truncate">
                        {pickLocalized(cat as unknown as Record<string, unknown>, "name", locale)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/" className="py-2.5 hover:text-[#4B329B] transition">
              {t.nav.home}
            </Link>
            <Link href="/shop" className="py-2.5 hover:text-[#4B329B] transition">
              {t.nav.shop}
            </Link>
            <Link href="/rentals" className="py-2.5 text-[#4B329B] hover:text-[#1F2A5C] transition">
              {t.nav.rentals}
            </Link>
            <Link href="/marketplace" className="py-2.5 hover:text-[#4B329B] transition">
              {t.nav.marketplace}
            </Link>
            <Link href="/about" className="py-2.5 hover:text-[#4B329B] transition">
              {t.nav.about}
            </Link>
            <Link href="/contact" className="py-2.5 hover:text-[#4B329B] transition">
              {t.nav.contact}
            </Link>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#5A6072]">
            <Link href="/track-order" className="hover:text-[#1F2A5C]">
              {t.nav.trackOrder}
            </Link>
            <Link href="/faq" className="hover:text-[#1F2A5C]">
              {t.nav.faq}
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] py-2 ps-3.5 pe-10 text-sm"
          />
          <button
            type="submit"
            aria-label={t.common.search}
            className="absolute inset-y-1 end-1 rounded-lg bg-[#1F2A5C] px-2.5 text-white flex items-center"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>
    </header>

      {/* Mobile Slide-Out Drawer (outside header so backdrop-blur never clips fixed positioning) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-2xl flex flex-col gap-4 z-10">
            <div className="flex items-center justify-between border-b border-[#E4E1D8] pb-3">
              <span className="font-extrabold text-[#1F2A5C] text-lg">ZAMEEL | زميل</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F7F6F2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2 text-sm font-semibold">
              <Link href="/" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#F7F6F2]">
                {t.nav.home}
              </Link>
              <Link href="/shop" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#F7F6F2]">
                {t.nav.shop}
              </Link>
              <Link href="/rentals" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#F7F6F2]">
                {t.nav.rentals}
              </Link>
              <Link href="/marketplace" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#F7F6F2]">
                {t.nav.marketplace}
              </Link>
              <Link href="/track-order" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#F7F6F2]">
                {t.nav.trackOrder}
              </Link>
              <Link href="/about" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#F7F6F2]">
                {t.nav.about}
              </Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#F7F6F2]">
                {t.nav.contact}
              </Link>
              <Link href="/faq" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#F7F6F2]">
                {t.nav.faq}
              </Link>
            </div>

            <div className="border-t border-[#E4E1D8] pt-3">
              <p className="text-xs font-bold uppercase text-[#5A6072] mb-2">{t.nav.categories}</p>
              <div className="grid grid-cols-1 gap-1.5">
                {rootCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="text-xs py-1.5 px-2 rounded hover:bg-[#F7F6F2]"
                  >
                    {pickLocalized(cat as unknown as Record<string, unknown>, "name", locale)}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-auto border-t border-[#E4E1D8] pt-3 flex flex-col gap-2">
              {userEmail ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="w-full rounded-xl bg-[#1F2A5C] py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {t.nav.dashboard}
                  </Link>
                  {(userRole === "admin" || userRole === "moderator") && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="w-full rounded-xl bg-[#FF6B4A] py-2.5 text-center text-sm font-semibold text-white"
                    >
                      {t.nav.admin}
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-xl bg-[#1F2A5C] py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t.nav.login}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
