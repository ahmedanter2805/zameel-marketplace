"use client";

import React, { useMemo, useState } from "react";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { ProductCard } from "@/components/catalog/ProductCard";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { pickLocalized } from "@/lib/i18n";
import type { Brand, Category, Product } from "@/lib/types";

export function ShopBrowser({
  products,
  categories,
  brands,
  initialCategorySlug = "",
  pageTitle,
  pageSubtitle,
}: {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  initialCategorySlug?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}) {
  const { locale, t } = useLocale();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPriceEgp, setMaxPriceEgp] = useState<number>(2000);
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "price_asc" | "price_desc" | "relevance">("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(12);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const shopCategories = categories.filter((c) => c.scope === "shop" || c.scope === "both");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const activeCat = shopCategories.find((c) => c.slug === selectedCategory);
    const activeSubIds = activeCat
      ? [activeCat.id, ...shopCategories.filter((c) => c.parent_id === activeCat.id).map((c) => c.id)]
      : [];

    const out = products.filter((p) => {
      if (selectedCategory && activeCat) {
        const matchesCat =
          activeSubIds.includes(p.category_id) || p.category?.slug === selectedCategory;
        if (!matchesCat) return false;
      }
      if (selectedBrand) {
        const br = brands.find((b) => b.slug === selectedBrand);
        if (br && p.brand_id !== br.id && p.brand?.slug !== selectedBrand) return false;
      }
      if (inStockOnly && p.stock_on_hand <= 0) return false;
      if (maxPriceEgp > 0 && p.price_piasters > maxPriceEgp * 100) return false;
      if (q) {
        const haystack = `${p.name_en} ${p.name_ar} ${p.sku} ${p.short_desc_en ?? ""} ${p.short_desc_ar ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") out.sort((a, b) => a.price_piasters - b.price_piasters);
    else if (sortBy === "price_desc") out.sort((a, b) => b.price_piasters - a.price_piasters);
    else if (sortBy === "popular") out.sort((a, b) => b.sales_count - a.sales_count);
    else if (sortBy === "relevance" && q) {
      out.sort((a, b) => {
        const aStarts = a.name_en.toLowerCase().startsWith(q) || a.name_ar.includes(q) ? 1 : 0;
        const bStarts = b.name_en.toLowerCase().startsWith(q) || b.name_ar.includes(q) ? 1 : 0;
        return bStarts - aStarts;
      });
    }
    return out;
  }, [products, search, selectedCategory, selectedBrand, inStockOnly, maxPriceEgp, sortBy, shopCategories, brands]);

  const clearAll = () => {
    setSearch("");
    setSelectedCategory(initialCategorySlug);
    setSelectedBrand("");
    setInStockOnly(false);
    setMaxPriceEgp(2000);
    setSortBy("popular");
  };

  const FiltersPanel = (
    <div className="space-y-6 rounded-2xl border border-[#E4E1D8] bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold text-sm text-[#151D42]">{t.shop.category}</h2>
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-semibold text-[#FF6B4A] hover:underline"
        >
          {t.shop.clearFilters}
        </button>
      </div>

      {/* Category List */}
      <div className="space-y-1 max-h-64 overflow-y-auto pe-1">
        <button
          type="button"
          onClick={() => setSelectedCategory("")}
          className={`w-full text-start rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
            selectedCategory === "" ? "bg-[#1F2A5C] text-white" : "hover:bg-[#F7F6F2] text-[#14192D]"
          }`}
        >
          {t.shop.allCategories}
        </button>
        {shopCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`w-full text-start rounded-lg px-2.5 py-1.5 text-xs font-medium ${
              cat.parent_id ? "ps-5" : "font-semibold"
            } ${
              selectedCategory === cat.slug
                ? "bg-[#1F2A5C] text-white"
                : "hover:bg-[#F7F6F2] text-[#14192D]"
            }`}
          >
            {pickLocalized(cat as unknown as Record<string, unknown>, "name", locale)}
          </button>
        ))}
      </div>

      {/* Brand */}
      <div className="space-y-2 border-t border-[#E4E1D8] pt-4">
        <label className="block font-extrabold text-xs text-[#151D42]">{t.shop.brand}</label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-xs font-medium"
        >
          <option value="">{t.shop.allBrands}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {locale === "ar" ? b.name_ar : b.name_en}
            </option>
          ))}
        </select>
      </div>

      {/* Price Ceiling */}
      <div className="space-y-2 border-t border-[#E4E1D8] pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-[#151D42]">{t.shop.maxPrice}</span>
          <span className="font-bold text-[#4B329B]">{maxPriceEgp} EGP</span>
        </div>
        <input
          type="range"
          min={50}
          max={5000}
          step={50}
          value={maxPriceEgp}
          onChange={(e) => setMaxPriceEgp(Number(e.target.value))}
          className="w-full accent-[#4B329B]"
        />
      </div>

      {/* Availability */}
      <label className="flex items-center gap-2 border-t border-[#E4E1D8] pt-4 text-xs font-semibold cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="rounded accent-[#1F2A5C]"
        />
        <span>{t.shop.inStockOnly}</span>
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">
            {pageTitle ?? t.shop.title}
          </h1>
          <p className="text-sm text-[#5A6072] mt-1">{pageSubtitle ?? t.shop.subtitle}</p>
        </div>

        {/* Search + Sort + View Mode */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="h-4 w-4 text-[#5A6072] absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.shop.search}
              className="w-full rounded-xl border border-[#E4E1D8] bg-white py-2 ps-9 pe-3 text-sm"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-[#E4E1D8] bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="popular">{t.shop.sortPopular}</option>
            <option value="newest">{t.shop.sortNewest}</option>
            <option value="price_asc">{t.shop.sortPriceAsc}</option>
            <option value="price_desc">{t.shop.sortPriceDesc}</option>
            <option value="relevance">{t.shop.sortRelevance}</option>
          </select>

          <div className="hidden sm:flex rounded-xl border border-[#E4E1D8] bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid View"
              className={`rounded-lg p-1.5 ${viewMode === "grid" ? "bg-[#1F2A5C] text-white" : "text-[#5A6072]"}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List View"
              className={`rounded-lg p-1.5 ${viewMode === "list" ? "bg-[#1F2A5C] text-white" : "text-[#5A6072]"}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-[#E4E1D8] bg-white px-3 py-2 text-xs font-bold"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{t.shop.category}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3">{FiltersPanel}</aside>

        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#5A6072] font-medium">
            <span>
              {t.shop.showingResults} <strong className="text-[#14192D]">{filtered.length}</strong>{" "}
              {t.shop.productsLabel}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E1D8] bg-white p-12 text-center space-y-3">
              <p className="text-base font-bold text-[#14192D]">{t.shop.noProducts}</p>
              <button
                type="button"
                onClick={clearAll}
                className="rounded-xl bg-[#1F2A5C] px-4 py-2 text-xs font-bold text-white"
              >
                {t.shop.clearFilters}
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                    : "flex flex-col gap-4"
                }
              >
                {filtered.slice(0, visibleCount).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    layout={viewMode}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {filtered.length > visibleCount && (
                <div className="pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="rounded-xl border border-[#E4E1D8] bg-white px-6 py-2.5 text-sm font-bold text-[#1F2A5C] hover:border-[#4B329B]"
                  >
                    {locale === "ar" ? "عرض المزيد" : "Load More Products"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/50 flex justify-end">
          <div className="w-80 max-w-full bg-[#F7F6F2] h-full overflow-y-auto p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-sm">{t.shop.category}</span>
              <button type="button" onClick={() => setMobileFiltersOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {FiltersPanel}
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
