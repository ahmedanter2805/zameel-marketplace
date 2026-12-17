"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { PlusCircle, Search } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { EquipmentCard } from "@/components/catalog/EquipmentCard";
import { pickLocalized } from "@/lib/i18n";
import type { Category, Equipment } from "@/lib/types";

export function RentalCatalogBrowser({
  equipment,
  categories,
  mode,
}: {
  equipment: Equipment[];
  categories: Category[];
  mode: "all_rentals" | "student_marketplace";
}) {
  const { locale, t } = useLocale();
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("");
  const [ownerFilter, setOwnerFilter] = useState<"all" | "platform" | "student">(
    mode === "student_marketplace" ? "student" : "all"
  );
  const [availableOnly, setAvailableOnly] = useState(false);

  const rentalCats = categories.filter((c) => c.scope === "rental" || c.scope === "both");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return equipment.filter((e) => {
      if (mode === "student_marketplace" && e.owner_type !== "student") return false;
      if (mode === "all_rentals" && ownerFilter !== "all" && e.owner_type !== ownerFilter) return false;
      if (availableOnly && !e.is_available) return false;
      if (selectedCat) {
        const cat = rentalCats.find((c) => c.slug === selectedCat);
        if (cat && e.category_id !== cat.id && e.category?.slug !== selectedCat) return false;
      }
      if (q) {
        const hay = `${e.name_en} ${e.name_ar} ${e.description_en} ${e.description_ar}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [equipment, mode, ownerFilter, availableOnly, selectedCat, rentalCats, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">
            {mode === "student_marketplace" ? t.rental.marketplaceTitle : t.rental.title}
          </h1>
          <p className="text-sm text-[#5A6072] mt-1">
            {mode === "student_marketplace" ? t.rental.marketplaceSubtitle : t.rental.subtitle}
          </p>
        </div>

        <Link
          href="/dashboard/listings"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B4A] px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:opacity-90 shrink-0 w-fit"
        >
          <PlusCircle className="h-4 w-4" />
          <span>{t.rental.listYourGear}</span>
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-[#E4E1D8] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
        <div className="relative">
          <Search className="h-4 w-4 text-[#5A6072] absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.common.search + "..."}
            className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] py-2 ps-9 pe-3 text-sm"
          />
        </div>

        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-xs font-semibold"
        >
          <option value="">{t.shop.allCategories}</option>
          {rentalCats.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {pickLocalized(cat as unknown as Record<string, unknown>, "name", locale)}
            </option>
          ))}
        </select>

        {mode === "all_rentals" && (
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value as typeof ownerFilter)}
            className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-xs font-semibold"
          >
            <option value="all">
              {locale === "ar" ? "كل الملاك (المنصة + الطلاب)" : "All Providers (Platform + Students)"}
            </option>
            <option value="platform">{t.rental.platformOwned}</option>
            <option value="student">{t.rental.studentOwned}</option>
          </select>
        )}

        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer px-2">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="rounded accent-[#4B329B]"
          />
          <span>{t.rental.available}</span>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E1D8] bg-white p-12 text-center space-y-3">
          <p className="font-bold text-base text-[#14192D]">
            {mode === "student_marketplace"
              ? locale === "ar"
                ? "لا توجد معدات طلابية معتمدة مطابقة حالياً. كن أول من يعرض معداته!"
                : "No approved student listings match right now. Be the first student to list your gear!"
              : locale === "ar"
              ? "لا توجد معدات مطابقة للبحث."
              : "No equipment matches your filters."}
          </p>
          <Link
            href="/dashboard/listings"
            className="inline-block rounded-xl bg-[#1F2A5C] px-5 py-2.5 text-xs font-bold text-white"
          >
            {t.rental.listYourGear}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <EquipmentCard key={item.id} equipment={item} />
          ))}
        </div>
      )}
    </div>
  );
}
