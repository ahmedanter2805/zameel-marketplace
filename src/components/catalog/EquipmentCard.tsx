"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { CalendarClock, CheckCircle2, Heart, MapPin, Shield, Star } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { formatEGP } from "@/lib/money";
import { pickLocalized } from "@/lib/i18n";
import type { Equipment } from "@/lib/types";

export function EquipmentCard({ equipment }: { equipment: Equipment }) {
  const { locale, t } = useLocale();
  const { toggleWishlist, isWishlisted } = useStore();

  const name = pickLocalized(equipment as unknown as Record<string, unknown>, "name", locale);
  const pickup = pickLocalized(equipment as unknown as Record<string, unknown>, "pickup_location", locale);
  const primaryImage = equipment.images?.find((i) => i.is_primary) ?? equipment.images?.[0];
  const wishlisted = isWishlisted("equipment", equipment.id);
  const isStudent = equipment.owner_type === "student";

  return (
    <article className="zameel-card overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] bg-[#F7F6F2]">
        <Link href={`/rentals/${equipment.slug}`} className="block w-full h-full">
          <Image
            src={primaryImage?.url ?? "https://upload.wikimedia.org/wikipedia/commons/7/79/Tektronix_475A_oscilloscope.jpg"}
            alt={name}
            fill
            className="object-cover transition-transform duration-300 hover:scale-105"
          />
        </Link>

        <div className="absolute top-2.5 start-2.5 flex flex-col gap-1">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              isStudent
                ? "bg-[#FF6B4A] text-white"
                : "bg-[#4B329B] text-white"
            }`}
          >
            {isStudent ? t.rental.studentOwned : t.rental.platformOwned}
          </span>
          <span className="rounded-full bg-[#FFC857] text-[#151D42] px-2.5 py-0.5 text-[10px] font-bold w-fit">
            {t.rental.rentEquipmentBadge}
          </span>
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist("equipment", equipment.id)}
          aria-label={t.shop.saveWishlist}
          className={`absolute top-2.5 end-2.5 rounded-full p-1.5 border shadow-sm transition ${
            wishlisted
              ? "bg-[#FF6B4A] text-white border-[#FF6B4A]"
              : "bg-white text-[#14192D] border-[#E4E1D8] hover:border-[#4B329B]"
          }`}
        >
          <Heart className="h-4 w-4" fill={wishlisted ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 font-semibold text-[#4B329B]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t.rental.verifiedBadge}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-semibold border ${
              equipment.is_available
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            {equipment.is_available ? t.rental.available : t.rental.unavailable}
          </span>
        </div>

        <Link
          href={`/rentals/${equipment.slug}`}
          className="font-bold text-sm sm:text-base text-[#14192D] hover:text-[#4B329B] line-clamp-2 leading-snug"
        >
          {name}
        </Link>

        <div className="flex items-center gap-1.5 text-xs text-[#5A6072]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#4B329B]" />
          <span className="truncate">{pickup}</span>
        </div>

        {isStudent && equipment.owner_name && (
          <p className="text-[11px] font-semibold text-[#4B329B] truncate">
            {equipment.owner_name}
            {equipment.owner_university_en
              ? ` • ${locale === "ar" ? equipment.owner_university_ar ?? equipment.owner_university_en : equipment.owner_university_en}`
              : ""}
          </p>
        )}

        <div className="flex items-center justify-between text-xs text-[#5A6072]">
          <span className="inline-flex items-center gap-1">
            <Shield className="h-3.5 w-3.5 text-[#1F2A5C]" />
            {equipment.deposit_piasters > 0
              ? `${t.rental.deposit}: ${formatEGP(equipment.deposit_piasters, locale)}`
              : t.rental.noDeposit}
          </span>
          {equipment.rating_count > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#14192D]">
              <Star className="h-3.5 w-3.5 text-[#F59E0B] fill-[#F59E0B]" />
              {Number(equipment.rating_avg).toFixed(1)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-[#E4E1D8] flex items-center justify-between gap-2">
          <div>
            <span className="text-base sm:text-lg font-extrabold text-[#1F2A5C]">
              {formatEGP(equipment.daily_rate_piasters, locale)}
            </span>
            <span className="text-xs text-[#5A6072] ms-1">{t.rental.perDay}</span>
          </div>

          <Link
            href={`/rentals/${equipment.slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4B329B] px-3 py-2 text-xs font-bold text-white hover:bg-[#1F2A5C] transition"
          >
            <CalendarClock className="h-4 w-4 text-[#FFC857]" />
            <span>{t.rental.viewDetails}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
