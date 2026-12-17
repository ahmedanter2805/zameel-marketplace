"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";

interface SiteFooterProps {
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address_en: string;
    address_ar: string;
  };
}

export function SiteFooter({ contact }: SiteFooterProps) {
  const { locale, t, toggleLocale } = useLocale();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<string | null>(null);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus(
      locale === "ar"
        ? "شكراً! تم تسجيل بريدك لمتابعة تحديثات زميل."
        : "Thanks! Subscribed to Zameel updates."
    );
    setNewsletterEmail("");
  };

  return (
    <footer className="border-t border-[#E4E1D8] bg-[#151D42] text-white mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Image
              src="/images/zameel-logo.png"
              alt="Zameel"
              width={44}
              height={44}
              className="rounded-full"
            />
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">ZAMEEL | زميل</h3>
              <p className="text-xs text-[#FFC857] font-semibold">{t.brand.tagline}</p>
            </div>
          </div>
          <p className="text-sm text-white/75 leading-relaxed">{t.brand.desc}</p>
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10 transition"
          >
            <Globe className="h-4 w-4 text-[#FFC857]" />
            <span>{t.nav.language}</span>
          </button>
        </div>

        {/* Platform Links */}
        <div>
          <h4 className="font-bold text-sm uppercase tracking-wider text-[#FFC857] mb-4">
            {locale === "ar" ? "المنصة" : "Platform"}
          </h4>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li><Link href="/shop" className="hover:text-white">{t.nav.shop}</Link></li>
            <li><Link href="/rentals" className="hover:text-white">{t.nav.rentals}</Link></li>
            <li><Link href="/marketplace" className="hover:text-white">{t.nav.marketplace}</Link></li>
            <li><Link href="/track-order" className="hover:text-white">{t.nav.trackOrder}</Link></li>
            <li><Link href="/about" className="hover:text-white">{t.nav.about}</Link></li>
            <li><Link href="/faq" className="hover:text-white">{t.nav.faq}</Link></li>
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 className="font-bold text-sm uppercase tracking-wider text-[#FFC857] mb-4">
            {locale === "ar" ? "السياسات والأمان" : "Policies & Safety"}
          </h4>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/policies/terms" className="hover:text-white">
                {locale === "ar" ? "الشروط والأحكام" : "Terms & Conditions"}
              </Link>
            </li>
            <li>
              <Link href="/policies/privacy" className="hover:text-white">
                {locale === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
              </Link>
            </li>
            <li>
              <Link href="/policies/rental-policy" className="hover:text-white">
                {locale === "ar" ? "سياسة التأجير والتأمين" : "Rental & Deposit Policy"}
              </Link>
            </li>
            <li>
              <Link href="/policies/return-refund" className="hover:text-white">
                {locale === "ar" ? "سياسة الاسترجاع والاسترداد" : "Return & Refund Policy"}
              </Link>
            </li>
            <li>
              <Link href="/policies/safety-verification" className="hover:text-white">
                {locale === "ar" ? "الأمان وتوثيق الطلاب" : "Safety & Verification"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact & Newsletter */}
        <div className="space-y-4">
          <h4 className="font-bold text-sm uppercase tracking-wider text-[#FFC857]">
            {t.nav.contact}
          </h4>
          <div className="space-y-2 text-sm text-white/80">
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#FFC857] shrink-0 mt-0.5" />
              <span>{locale === "ar" ? contact.address_ar : contact.address_en}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#FFC857] shrink-0" />
              <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#FFC857] shrink-0" />
              <span dir="ltr">{contact.phone}</span>
            </p>
          </div>

          <form onSubmit={handleNewsletter} className="pt-2 space-y-2">
            <label className="block text-xs font-semibold text-white/85">
              {locale === "ar" ? "اشترك في نشرة زميل الجامعية" : "Campus Newsletter"}
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="student@university.edu.eg"
                className="flex-1 rounded-lg bg-white/10 border border-white/20 px-3 py-1.5 text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-[#FFC857]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#FFC857] px-3 py-1.5 text-xs font-bold text-[#151D42] hover:opacity-90"
              >
                {locale === "ar" ? "اشترك" : "Join"}
              </button>
            </div>
            {newsletterStatus && <p className="text-xs text-[#FFC857]">{newsletterStatus}</p>}
          </form>
        </div>
      </div>

      <div className="border-t border-white/10 pt-4 pb-20 md:pb-4 px-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Zameel | زميل — University Electronics & Equipment Sharing Platform.
      </div>
    </footer>
  );
}
