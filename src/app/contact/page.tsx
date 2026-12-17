"use client";

import React, { useState } from "react";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";

export default function ContactPage() {
  const { locale, t } = useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, category: "general", subject, message }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus({ ok: false, text: data.error ?? "Failed to send message." });
    } else {
      setStatus({
        ok: true,
        text:
          locale === "ar"
            ? `تم استلام رسالتك برقم ${data.ticket_number}`
            : `Support ticket ${data.ticket_number} submitted!`,
      });
      setSubject("");
      setMessage("");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-5 space-y-5">
        <h1 className="text-3xl font-extrabold text-[#151D42]">{t.nav.contact}</h1>
        <p className="text-sm text-[#5A6072] leading-relaxed">
          {locale === "ar"
            ? "فريق دعم زميل متاح لمساعدتك في الطلبات، حجوزات المعدات، أو توثيق الحساب الجامعي."
            : "Zameel support is ready to help with orders, equipment bookings, or university verification."}
        </p>
        <div className="rounded-2xl border border-[#E4E1D8] bg-white p-5 space-y-3 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Mail className="h-4 w-4 text-[#4B329B]" /> support@zameel.edu.eg
          </p>
          <p className="flex items-center gap-2 font-semibold">
            <Phone className="h-4 w-4 text-[#4B329B]" /> +20 100 000 0000
          </p>
          <a
            href="https://wa.me/201000000000"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
          >
            <MessageSquare className="h-4 w-4" />
            <span>{locale === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}</span>
          </a>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="md:col-span-7 rounded-2xl border border-[#E4E1D8] bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.auth.fullName}
            className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.auth.email}
            className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
          />
        </div>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={t.auth.phone}
          className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
        />
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={locale === "ar" ? "الموضوع" : "Subject"}
          className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
        />
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={locale === "ar" ? "اكتب رسالتك هنا..." : "How can we help?"}
          className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] p-3 text-sm"
        />
        {status && (
          <p className={`text-xs font-bold ${status.ok ? "text-emerald-700" : "text-red-600"}`}>
            {status.text}
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded-xl bg-[#1F2A5C] py-3 text-sm font-bold text-white hover:bg-[#4B329B]"
        >
          {t.common.submit}
        </button>
      </form>
    </div>
  );
}
