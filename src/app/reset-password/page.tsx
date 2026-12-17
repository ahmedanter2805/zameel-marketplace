"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocale } from "@/components/providers/LocaleProvider";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const { locale, t } = useLocale();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const supabase = createClient();
    if (!supabase) {
      setError(t.common.configBanner);
      return;
    }

    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
    });
    if (resetErr) setError(resetErr.message);
    else
      setMessage(
        locale === "ar"
          ? "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني."
          : "Password reset link sent to your email."
      );
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <h1 className="text-xl font-extrabold text-[#151D42]">{t.auth.resetTitle}</h1>
        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.email}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            />
          </div>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
          {message && <p className="text-xs font-semibold text-emerald-700">{message}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-[#1F2A5C] py-3 text-sm font-bold text-white hover:bg-[#4B329B]"
          >
            {t.auth.sendResetBtn}
          </button>
        </form>
        <Link href="/login" className="block text-center text-xs font-bold text-[#4B329B]">
          {t.auth.signInBtn}
        </Link>
      </div>
    </div>
  );
}
