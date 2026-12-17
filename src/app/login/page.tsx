"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const { locale, t } = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setError(t.common.configBanner);
      return;
    }

    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-xl bg-[#1F2A5C] text-[#FFC857] flex items-center justify-center">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-extrabold text-[#151D42]">{t.auth.loginTitle}</h1>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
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

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold">{t.auth.password}</label>
              <Link href="/reset-password" className="text-xs font-semibold text-[#4B329B] hover:underline">
                {t.auth.forgotPassword}
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1F2A5C] py-3 text-sm font-bold text-white hover:bg-[#4B329B] disabled:opacity-50"
          >
            {loading ? t.common.loading : t.auth.signInBtn}
          </button>
        </form>

        <p className="text-center text-xs text-[#5A6072]">
          {t.auth.noAccount}{" "}
          <Link href="/register" className="font-bold text-[#4B329B] hover:underline">
            {t.auth.signUpBtn}
          </Link>
        </p>

        <p className="text-center text-[11px] text-[#5A6072]">
          {locale === "ar"
            ? "دخول آمن عبر Supabase Authentication"
            : "Secured with Supabase Authentication"}
        </p>
      </div>
    </div>
  );
}
