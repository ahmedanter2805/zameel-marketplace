"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/catalog/ProductCard";
import { formatEGP, getDiscountPercent } from "@/lib/money";
import { pickLocalized } from "@/lib/i18n";
import type { Product, ProductVariant, Review } from "@/lib/types";

export function ProductDetailView({
  product,
  related,
  initialReviews,
}: {
  product: Product;
  related: Product[];
  initialReviews: Review[];
}) {
  const { locale, t } = useLocale();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants?.[0] ?? null
  );
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revMessage, setRevMessage] = useState<string | null>(null);

  const name = pickLocalized(product as unknown as Record<string, unknown>, "name", locale);
  const description = pickLocalized(product as unknown as Record<string, unknown>, "description", locale);
  const deliveryInfo = pickLocalized(product as unknown as Record<string, unknown>, "delivery_info", locale);
  const features = locale === "ar" ? product.features_ar : product.features_en;
  const activePrice = selectedVariant?.price_piasters ?? product.price_piasters;
  const compareAt = selectedVariant?.compare_at_piasters ?? product.compare_at_piasters;
  const discount = getDiscountPercent(activePrice, compareAt);
  const stock = selectedVariant?.stock ?? product.stock_on_hand;
  const wishlisted = isWishlisted("product", product.id);
  const images =
    product.images.length > 0
      ? product.images
      : [{ id: "def", url: "https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg", alt_en: name, alt_ar: name, sort_order: 0, is_primary: true }];

  const handleAdd = async () => {
    if (stock <= 0) return;
    await addToCart(product, qty, selectedVariant);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevMessage(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target_type: "product",
        product_id: product.id,
        rating: revRating,
        comment: revComment,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setRevMessage(data.error ?? "Unable to submit review.");
      return;
    }
    setReviews((prev) => [data.review, ...prev]);
    setRevComment("");
    setRevMessage(locale === "ar" ? "تم نشر تقييمك بنجاح." : "Review submitted successfully.");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#5A6072] flex items-center gap-2">
        <Link href="/" className="hover:text-[#1F2A5C]">{t.nav.home}</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#1F2A5C]">{t.nav.shop}</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link href={`/category/${product.category.slug}`} className="hover:text-[#1F2A5C]">
              {pickLocalized(product.category as unknown as Record<string, unknown>, "name", locale)}
            </Link>
          </>
        )}
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-[4/3] rounded-2xl border border-[#E4E1D8] bg-white overflow-hidden">
            <Image
              src={images[selectedImageIdx]?.url ?? "https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg"}
              alt={name}
              fill
              className="object-cover"
              priority
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(i)}
                  className={`relative h-16 w-20 rounded-xl border bg-white overflow-hidden ${
                    i === selectedImageIdx ? "border-[#4B329B] ring-2 ring-[#4B329B]/20" : "border-[#E4E1D8]"
                  }`}
                >
                  <Image src={img.url} alt={name} fill className="object-contain p-1.5" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Details */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[#1F2A5C] px-3 py-1 font-bold text-white">
              {t.rental.buyProductBadge}
            </span>
            <span className="font-mono text-[#5A6072]">
              {t.shop.sku}: {selectedVariant?.sku ?? product.sku}
            </span>
            {product.brand && (
              <span className="rounded-full bg-[#F7F6F2] border border-[#E4E1D8] px-2.5 py-0.5 font-semibold">
                {locale === "ar" ? product.brand.name_ar : product.brand.name_en}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">{name}</h1>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 text-[#F59E0B] fill-[#F59E0B]" />
              <span className="font-bold">{Number(product.rating_avg).toFixed(1)}</span>
              <span className="text-[#5A6072]">({product.rating_count})</span>
            </div>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-bold border ${
                stock > 0
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {stock > 0 ? `${t.shop.inStock} (${stock})` : t.shop.outOfStock}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-[#1F2A5C]">
              {formatEGP(activePrice, locale)}
            </span>
            {compareAt && compareAt > activePrice && (
              <>
                <span className="text-base text-[#5A6072] line-through">
                  {formatEGP(compareAt, locale)}
                </span>
                <span className="rounded-full bg-[#FF6B4A] px-2.5 py-0.5 text-xs font-bold text-white">
                  -{discount}%
                </span>
              </>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#5A6072] leading-relaxed">{description}</p>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-[#151D42]">
                {t.shop.variants}
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      selectedVariant?.id === v.id
                        ? "border-[#4B329B] bg-[#E6DDFF]/50 text-[#1F2A5C]"
                        : "border-[#E4E1D8] bg-white hover:border-[#4B329B]"
                    }`}
                  >
                    {locale === "ar" ? v.title_ar : v.title_en}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart + Wishlist */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-xl border border-[#E4E1D8] bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 hover:bg-[#F7F6F2]"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, stock), q + 1))}
                className="p-3 hover:bg-[#F7F6F2]"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={stock <= 0}
              onClick={handleAdd}
              className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F2A5C] py-3.5 px-6 text-sm font-bold text-white hover:bg-[#4B329B] disabled:opacity-40 transition"
            >
              {added ? <Check className="h-5 w-5 text-[#FFC857]" /> : <ShoppingCart className="h-5 w-5" />}
              <span>{added ? t.shop.addedToCart : t.shop.addToCart}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist("product", product.id)}
              className={`rounded-xl border p-3.5 transition ${
                wishlisted
                  ? "border-[#FF6B4A] bg-[#FF6B4A] text-white"
                  : "border-[#E4E1D8] bg-white text-[#14192D]"
              }`}
              aria-label={t.shop.saveWishlist}
            >
              <Heart className="h-5 w-5" fill={wishlisted ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Delivery Info */}
          <div className="rounded-xl border border-[#E4E1D8] bg-white p-4 flex items-start gap-3 text-sm">
            <Truck className="h-5 w-5 text-[#4B329B] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#14192D]">{t.shop.deliveryInfo}</p>
              <p className="text-xs text-[#5A6072] mt-0.5">{deliveryInfo}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Specs & Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#151D42]">{t.shop.specs}</h2>
          <dl className="divide-y divide-[#E4E1D8] text-sm">
            {Object.entries(product.specs ?? {}).map(([k, v]) => (
              <div key={k} className="py-2.5 flex items-center justify-between gap-4">
                <dt className="font-semibold text-[#5A6072] capitalize">{k.replace(/_/g, " ")}</dt>
                <dd className="font-bold text-[#14192D] text-end">{String(v)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#151D42]">{t.shop.features}</h2>
          <ul className="space-y-2.5 text-sm">
            {features.map((feat, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Reviews */}
      <section className="rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-6">
        <h2 className="text-lg font-extrabold text-[#151D42]">{t.shop.reviews}</h2>

        <form onSubmit={handleReviewSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#F7F6F2] p-4 rounded-xl">
          <div className="md:col-span-2">
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="w-full rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-sm font-semibold"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} ★
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-8">
            <input
              type="text"
              required
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder={locale === "ar" ? "شارك تجربتك مع هذا المنتج..." : "Share your experience with this product..."}
              className="w-full rounded-lg border border-[#E4E1D8] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full rounded-lg bg-[#1F2A5C] py-2 text-sm font-bold text-white hover:bg-[#4B329B]"
            >
              {t.shop.writeReview}
            </button>
          </div>
          {revMessage && <p className="md:col-span-12 text-xs font-semibold text-[#4B329B]">{revMessage}</p>}
        </form>

        {reviews.length === 0 ? (
          <p className="text-sm text-[#5A6072]">
            {locale === "ar" ? "لا توجد تقييمات مكتوبة بعد." : "No written reviews yet."}
          </p>
        ) : (
          <div className="divide-y divide-[#E4E1D8]">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-3 space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#F59E0B]">{"★".repeat(rev.rating)}</span>
                  {rev.is_verified_transaction && (
                    <span className="rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 font-semibold">
                      {t.shop.verifiedPurchase}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#14192D]">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-[#151D42]">{t.shop.relatedProducts}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
