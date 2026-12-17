"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  GraduationCap,
  Lock,
  ShoppingBag,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { ProductCard } from "@/components/catalog/ProductCard";
import { EquipmentCard } from "@/components/catalog/EquipmentCard";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { pickLocalized } from "@/lib/i18n";
import type { Category, Equipment, Product } from "@/lib/types";

interface SpecialOffer {
  id: string;
  badge_en: string;
  badge_ar: string;
  title_en: string;
  title_ar: string;
  desc_en: string;
  desc_ar: string;
  cta_url: string;
}

interface HomeClientProps {
  categories: Category[];
  featuredProducts: Product[];
  platformEquipment: Equipment[];
  studentEquipment: Equipment[];
  heroConfig: {
    hero_title_en: string;
    hero_title_ar: string;
    hero_subtitle_en: string;
    hero_subtitle_ar: string;
    special_offers: SpecialOffer[];
  };
}

export function HomeClientSections({
  categories,
  featuredProducts,
  platformEquipment,
  studentEquipment,
  heroConfig,
}: HomeClientProps) {
  const { locale, dir, t } = useLocale();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const ArrowIcon = dir === "rtl" ? ArrowLeft : ArrowRight;

  const rootCategories = categories.filter((c) => !c.parent_id).slice(0, 12);

  return (
    <div>
      {/* C. Hero Section */}
      <section className="bg-paper-grid border-b border-[#E4E1D8]">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E6DDFF] px-3.5 py-1.5 text-xs font-bold text-[#4B329B]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.home.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#151D42] leading-[1.18]">
              {locale === "ar" ? heroConfig.hero_title_ar : heroConfig.hero_title_en}
            </h1>

            <p className="text-base sm:text-lg text-[#5A6072] max-w-2xl leading-relaxed">
              {locale === "ar" ? heroConfig.hero_subtitle_ar : heroConfig.hero_subtitle_en}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1F2A5C] px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#4B329B] transition"
              >
                <ShoppingBag className="h-4 w-4 text-[#FFC857]" />
                <span>{t.home.exploreProducts}</span>
                <ArrowIcon className="h-4 w-4" />
              </Link>

              <Link
                href="/rentals"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFC857] px-6 py-3.5 text-sm font-bold text-[#151D42] shadow-sm hover:opacity-90 transition"
              >
                <Wrench className="h-4 w-4" />
                <span>{t.home.rentEquipment}</span>
              </Link>

              <Link
                href="/dashboard/listings"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E4E1D8] bg-white px-5 py-3.5 text-sm font-bold text-[#1F2A5C] hover:border-[#4B329B] transition"
              >
                <Users className="h-4 w-4 text-[#FF6B4A]" />
                <span>{t.home.listEquipment}</span>
              </Link>
            </div>
          </div>

          {/* Right Brand & Hardware Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl bg-gradient-to-br from-[#1F2A5C] via-[#2B256B] to-[#4B329B] p-6 sm:p-8 text-white shadow-2xl overflow-hidden">
              <Image
                src="https://upload.wikimedia.org/wikipedia/commons/a/a2/Electronics_Laboratory.jpg"
                alt="Electronics & Robotics Engineering Lab"
                fill
                className="object-cover opacity-20 mix-blend-luminosity"
                priority
              />
              <div className="absolute -top-12 -end-12 h-40 w-40 rounded-full bg-[#FFC857]/25 blur-xl" />
              <div className="absolute -bottom-10 -start-10 h-36 w-36 rounded-full bg-[#FF6B4A]/30 blur-xl" />

              <div className="relative flex items-center justify-between border-b border-white/15 pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <Image
                    src="/images/zameel-logo.png"
                    alt="Zameel"
                    width={46}
                    height={46}
                    className="rounded-full ring-2 ring-[#FFC857]/50"
                  />
                  <div>
                    <p className="font-extrabold text-base">ZAMEEL | زميل</p>
                    <p className="text-xs text-[#FFC857]">{t.brand.tagline}</p>
                  </div>
                </div>
                <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
                  EGP • Campus
                </span>
              </div>

              <div className="relative grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#151D42]/70 border border-white/15 p-3.5 backdrop-blur-sm">
                  <Cpu className="h-5 w-5 text-[#FFC857] mb-2" />
                  <p className="text-xs text-white/75">{locale === "ar" ? "شراء القطع" : "Buy Supplies"}</p>
                  <p className="text-sm font-bold mt-0.5">Arduino • RPi 4 • ESP32</p>
                </div>
                <div className="rounded-2xl bg-[#151D42]/70 border border-white/15 p-3.5 backdrop-blur-sm">
                  <CalendarCheck className="h-5 w-5 text-[#FF6B4A] mb-2" />
                  <p className="text-xs text-white/75">{locale === "ar" ? "تأجير يومي" : "Daily Rentals"}</p>
                  <p className="text-sm font-bold mt-0.5">Scopes • 3D Printers</p>
                </div>
                <div className="col-span-2 rounded-2xl bg-[#151D42]/70 border border-white/15 p-3.5 flex items-center justify-between backdrop-blur-sm">
                  <div>
                    <p className="text-xs text-[#FFC857] font-bold">
                      {locale === "ar" ? "مقارنة ذكية لطلاب المشاريع" : "Smart Project Economics"}
                    </p>
                    <p className="text-xs text-white/85 mt-1">
                      {locale === "ar"
                        ? "وفر حتى 80% من تكلفة المشروع باستئجار أجهزة القياس بدلاً من شرائها."
                        : "Save up to 80% of project costs by renting lab instruments instead of buying."}
                    </p>
                  </div>
                  <GraduationCap className="h-8 w-8 text-white/90 shrink-0 ms-3" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Campus Highlights Bar */}
        <div className="border-t border-[#E4E1D8] bg-white/80 backdrop-blur-xs">
          <div className="mx-auto max-w-7xl px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center sm:text-start">
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <span className="text-lg font-extrabold text-[#1F2A5C]">16+</span>
              <span className="text-xs font-semibold text-[#5A6072]">
                {locale === "ar" ? "قسم هندسي ومعمل" : "Engineering Categories"}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <span className="text-lg font-extrabold text-[#4B329B]">EGP</span>
              <span className="text-xs font-semibold text-[#5A6072]">
                {locale === "ar" ? "تسعير طلابي شفاف" : "Student-Friendly Pricing"}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <span className="text-lg font-extrabold text-[#FF6B4A]">24h</span>
              <span className="text-xs font-semibold text-[#5A6072]">
                {locale === "ar" ? "استلام جامعي فوري" : "Campus Hub Pickup"}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <span className="text-lg font-extrabold text-emerald-700">100%</span>
              <span className="text-xs font-semibold text-[#5A6072]">
                {locale === "ar" ? "حجوزات بدون تضارب" : "Conflict-Free Bookings"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* D. Main Service Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#151D42] mb-6">
          {t.home.servicesTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link href="/shop" className="zameel-card p-6 flex flex-col gap-3 group">
            <div className="h-11 w-11 rounded-xl bg-[#1F2A5C] text-[#FFC857] flex items-center justify-center">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-extrabold text-[#14192D] group-hover:text-[#4B329B]">
              {t.home.service1Title}
            </h3>
            <p className="text-sm text-[#5A6072] leading-relaxed">{t.home.service1Desc}</p>
            <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#1F2A5C]">
              {t.home.exploreProducts} <ArrowIcon className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link href="/rentals" className="zameel-card p-6 flex flex-col gap-3 group">
            <div className="h-11 w-11 rounded-xl bg-[#4B329B] text-white flex items-center justify-center">
              <Wrench className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-extrabold text-[#14192D] group-hover:text-[#4B329B]">
              {t.home.service2Title}
            </h3>
            <p className="text-sm text-[#5A6072] leading-relaxed">{t.home.service2Desc}</p>
            <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#4B329B]">
              {t.home.rentEquipment} <ArrowIcon className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link href="/marketplace" className="zameel-card p-6 flex flex-col gap-3 group">
            <div className="h-11 w-11 rounded-xl bg-[#FF6B4A] text-white flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-extrabold text-[#14192D] group-hover:text-[#4B329B]">
              {t.home.service3Title}
            </h3>
            <p className="text-sm text-[#5A6072] leading-relaxed">{t.home.service3Desc}</p>
            <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#FF6B4A]">
              {t.nav.marketplace} <ArrowIcon className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* E. Shop by Categories */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#151D42]">
              {t.home.categoriesTitle}
            </h2>
            <p className="text-sm text-[#5A6072] mt-1">{t.home.categoriesSub}</p>
          </div>
          <Link href="/shop" className="text-sm font-bold text-[#4B329B] hover:underline shrink-0">
            {t.home.viewAll}
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {rootCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="zameel-card p-3 flex flex-col items-center text-center gap-2.5 group"
            >
              <div className="relative h-20 w-full rounded-xl overflow-hidden bg-[#F7F6F2]">
                <Image
                  src={cat.image_url ?? "https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg"}
                  alt={pickLocalized(cat as unknown as Record<string, unknown>, "name", locale)}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span className="text-xs font-bold text-[#14192D] leading-snug line-clamp-2">
                {pickLocalized(cat as unknown as Record<string, unknown>, "name", locale)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* F. Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#151D42]">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm text-[#5A6072] mt-1">{t.home.featuredSub}</p>
          </div>
          <Link href="/shop" className="text-sm font-bold text-[#4B329B] hover:underline shrink-0">
            {t.home.viewAll}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.slice(0, 8).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* G. Popular Equipment for Rent */}
      <section className="bg-white border-y border-[#E4E1D8] py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#151D42]">
                {t.home.rentalsTitle}
              </h2>
              <p className="text-sm text-[#5A6072] mt-1">{t.home.rentalsSub}</p>
            </div>
            <Link href="/rentals" className="text-sm font-bold text-[#4B329B] hover:underline shrink-0">
              {t.home.viewAll}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {platformEquipment.slice(0, 6).map((item) => (
              <EquipmentCard key={item.id} equipment={item} />
            ))}
          </div>
        </div>
      </section>

      {/* H. Student Marketplace Highlight */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="rounded-3xl bg-[#1F2A5C] text-white p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B4A] px-3 py-1 text-xs font-bold">
              <Users className="h-3.5 w-3.5" />
              {t.nav.marketplace}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">{t.home.marketplaceTitle}</h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              {t.home.marketplaceSub}
            </p>
            {studentEquipment.length === 0 && (
              <p className="text-xs text-[#FFC857]">
                {locale === "ar"
                  ? "اعرض أدواتك أو معداتك المعتمدة الآن لتظهر لزملائك بعد مراجعة الإدارة."
                  : "Submit your equipment from your student dashboard—approved listings appear here after admin review."}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/marketplace"
              className="rounded-xl bg-[#FFC857] px-5 py-3 text-sm font-bold text-[#151D42] hover:opacity-90"
            >
              {t.nav.marketplace}
            </Link>
            <Link
              href="/dashboard/listings"
              className="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              {t.rental.listYourGear}
            </Link>
          </div>
        </div>

        {studentEquipment.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
            {studentEquipment.slice(0, 3).map((item) => (
              <EquipmentCard key={item.id} equipment={item} />
            ))}
          </div>
        )}
      </section>

      {/* I. Special Offers */}
      {heroConfig.special_offers?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#151D42] mb-6">
            {t.home.offersTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {heroConfig.special_offers.map((offer) => (
              <Link
                key={offer.id}
                href={offer.cta_url}
                className="zameel-card p-6 bg-gradient-to-br from-white to-[#F7F6F2] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-[#FFC857] px-3 py-0.5 text-xs font-extrabold text-[#151D42]">
                    {locale === "ar" ? offer.badge_ar : offer.badge_en}
                  </span>
                  <h3 className="text-lg font-extrabold text-[#14192D]">
                    {locale === "ar" ? offer.title_ar : offer.title_en}
                  </h3>
                  <p className="text-sm text-[#5A6072]">
                    {locale === "ar" ? offer.desc_ar : offer.desc_en}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4B329B]">
                  {t.home.viewAll} <ArrowIcon className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* J. How Zameel Works */}
      <section className="bg-white border-y border-[#E4E1D8] py-12">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#151D42] text-center mb-8">
            {t.home.howItWorksTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-[#E4E1D8] bg-[#FAF9F6] p-6 space-y-2">
              <h3 className="font-extrabold text-base text-[#1F2A5C]">{t.home.step1Title}</h3>
              <p className="text-sm text-[#5A6072] leading-relaxed">{t.home.step1Desc}</p>
            </div>
            <div className="rounded-2xl border border-[#E4E1D8] bg-[#FAF9F6] p-6 space-y-2">
              <h3 className="font-extrabold text-base text-[#4B329B]">{t.home.step2Title}</h3>
              <p className="text-sm text-[#5A6072] leading-relaxed">{t.home.step2Desc}</p>
            </div>
            <div className="rounded-2xl border border-[#E4E1D8] bg-[#FAF9F6] p-6 space-y-2">
              <h3 className="font-extrabold text-base text-[#FF6B4A]">{t.home.step3Title}</h3>
              <p className="text-sm text-[#5A6072] leading-relaxed">{t.home.step3Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* K. Trust and Safety */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#151D42] text-center mb-8">
          {t.home.trustTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: GraduationCap, title: t.home.trust1Title, desc: t.home.trust1Desc },
            { icon: Lock, title: t.home.trust2Title, desc: t.home.trust2Desc },
            { icon: ClipboardCheck, title: t.home.trust3Title, desc: t.home.trust3Desc },
            { icon: CheckCircle2, title: t.home.trust4Title, desc: t.home.trust4Desc },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="zameel-card p-5 space-y-2.5">
                <Icon className="h-6 w-6 text-[#4B329B]" />
                <h3 className="font-bold text-sm text-[#14192D]">{item.title}</h3>
                <p className="text-xs text-[#5A6072] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
