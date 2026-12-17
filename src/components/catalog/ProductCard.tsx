"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Eye, Heart, ShoppingCart, Star } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { formatEGP, getDiscountPercent } from "@/lib/money";
import { pickLocalized } from "@/lib/i18n";
import type { Product } from "@/lib/types";

export function ProductCard({
  product,
  layout = "grid",
  onQuickView,
}: {
  product: Product;
  layout?: "grid" | "list";
  onQuickView?: (product: Product) => void;
}) {
  const { locale, t } = useLocale();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [added, setAdded] = useState(false);

  const name = pickLocalized(product as unknown as Record<string, unknown>, "name", locale);
  const categoryName = product.category
    ? pickLocalized(product.category as unknown as Record<string, unknown>, "name", locale)
    : "";
  const primaryImage = product.images?.find((i) => i.is_primary) ?? product.images?.[0];
  const discount = getDiscountPercent(product.price_piasters, product.compare_at_piasters);
  const wishlisted = isWishlisted("product", product.id);

  const stockBadge =
    product.stock_on_hand <= 0
      ? { label: t.shop.outOfStock, cls: "bg-red-50 text-red-700 border-red-200" }
      : product.stock_on_hand <= 5
      ? { label: t.shop.lowStock, cls: "bg-amber-50 text-amber-800 border-amber-200" }
      : { label: t.shop.inStock, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };

  const handleAdd = async () => {
    if (product.stock_on_hand <= 0) return;
    await addToCart(product, 1, product.variants?.[0] ?? null);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article
      className={`zameel-card overflow-hidden flex ${
        layout === "list" ? "flex-col sm:flex-row" : "flex-col"
      }`}
    >
      <div
        className={`relative bg-[#F7F6F2] shrink-0 ${
          layout === "list" ? "sm:w-56 aspect-[4/3]" : "aspect-[4/3]"
        }`}
      >
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <Image
            src={primaryImage?.url ?? "https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg"}
            alt={name}
            fill
            className="object-cover transition-transform duration-300 hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 start-2.5 flex flex-col gap-1">
          <span className="rounded-full bg-[#1F2A5C] px-2.5 py-0.5 text-[10px] font-bold text-white">
            {t.rental.buyProductBadge}
          </span>
          {discount > 0 && (
            <span className="rounded-full bg-[#FF6B4A] px-2.5 py-0.5 text-[10px] font-bold text-white w-fit">
              -{discount}%
            </span>
          )}
        </div>

        {/* Wishlist & Quick View */}
        <div className="absolute top-2.5 end-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist("product", product.id)}
            aria-label={t.shop.saveWishlist}
            className={`rounded-full p-1.5 border shadow-sm transition ${
              wishlisted
                ? "bg-[#FF6B4A] text-white border-[#FF6B4A]"
                : "bg-white text-[#14192D] border-[#E4E1D8] hover:border-[#4B329B]"
            }`}
          >
            <Heart className="h-4 w-4" fill={wishlisted ? "currentColor" : "none"} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={t.shop.quickView}
              className="rounded-full bg-white p-1.5 border border-[#E4E1D8] text-[#14192D] shadow-sm hover:border-[#4B329B] transition"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A6072]">
          <span className="truncate font-medium">{categoryName}</span>
          <span className={`rounded-full border px-2 py-0.5 font-semibold ${stockBadge.cls}`}>
            {stockBadge.label}
          </span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="font-bold text-sm sm:text-base text-[#14192D] hover:text-[#4B329B] line-clamp-2 leading-snug"
        >
          {name}
        </Link>

        {product.rating_count > 0 && (
          <div className="flex items-center gap-1 text-xs text-[#5A6072]">
            <Star className="h-3.5 w-3.5 text-[#F59E0B] fill-[#F59E0B]" />
            <span className="font-semibold text-[#14192D]">{Number(product.rating_avg).toFixed(1)}</span>
            <span>({product.rating_count})</span>
          </div>
        )}

        <div className="mt-auto pt-2 flex items-end justify-between gap-2">
          <div>
            <div className="text-base sm:text-lg font-extrabold text-[#1F2A5C]">
              {formatEGP(product.price_piasters, locale)}
            </div>
            {product.compare_at_piasters && product.compare_at_piasters > product.price_piasters && (
              <div className="text-xs text-[#5A6072] line-through">
                {formatEGP(product.compare_at_piasters, locale)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock_on_hand <= 0}
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F2A5C] px-3 py-2 text-xs font-bold text-white hover:bg-[#4B329B] disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            {added ? <Check className="h-4 w-4 text-[#FFC857]" /> : <ShoppingCart className="h-4 w-4" />}
            <span>{added ? t.shop.addedToCart : t.shop.addToCart}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
