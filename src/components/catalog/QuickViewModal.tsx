"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, X } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { formatEGP } from "@/lib/money";
import { pickLocalized } from "@/lib/i18n";
import type { Product } from "@/lib/types";

export function QuickViewModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const { locale, t } = useLocale();
  const { addToCart } = useStore();

  if (!product) return null;

  const name = pickLocalized(product as unknown as Record<string, unknown>, "name", locale);
  const desc = pickLocalized(product as unknown as Record<string, unknown>, "short_desc", locale);
  const primaryImage = product.images?.find((i) => i.is_primary) ?? product.images?.[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white border border-[#E4E1D8] shadow-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="absolute top-3 end-3 z-10 rounded-full bg-white/90 p-1.5 border border-[#E4E1D8] hover:bg-[#F7F6F2]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative bg-[#F7F6F2] min-h-[240px]">
          <Image
            src={primaryImage?.url ?? "https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg"}
            alt={name}
            fill
            className="object-cover"
          />
        </div>

        <div className="p-6 flex flex-col gap-3">
          <span className="text-xs font-mono text-[#5A6072]">{product.sku}</span>
          <h3 className="text-lg font-extrabold text-[#14192D]">{name}</h3>
          <p className="text-sm text-[#5A6072] leading-relaxed">{desc}</p>

          <div className="text-2xl font-extrabold text-[#1F2A5C]">
            {formatEGP(product.price_piasters, locale)}
          </div>

          <div className="mt-auto pt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={product.stock_on_hand <= 0}
              onClick={async () => {
                await addToCart(product, 1, product.variants?.[0] ?? null);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F2A5C] py-2.5 text-sm font-bold text-white hover:bg-[#4B329B]"
            >
              <ShoppingCart className="h-4 w-4" />
              {t.shop.addToCart}
            </button>
            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="w-full rounded-xl border border-[#E4E1D8] py-2 text-center text-sm font-semibold text-[#14192D] hover:bg-[#F7F6F2]"
            >
              {locale === "ar" ? "عرض صفحة المنتج الكاملة" : "View Full Product Details"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
