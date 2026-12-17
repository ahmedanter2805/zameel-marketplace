"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const { locale, t } = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();
  const isDemoMode = !supabase;

  const signInWithValues = async (targetEmail: string, targetPass: string) => {
    setError(null);
    setLoading(true);
    try {
      if (supabase) {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: targetEmail,
          password: targetPass,
        });
        if (authError) {
          setError(authError.message);
          return;
        }
        router.push(targetEmail.toLowerCase() === "admin@zameel.edu.eg" ? "/admin" : "/dashboard");
        router.refresh();
      } else {
        const res = await fetch("/api/auth/demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "login", email: targetEmail, password: targetPass }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Invalid demo credentials.");
          return;
        }
        router.push(data.user?.role === "admin" ? "/admin" : "/dashboard");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await signInWithValues(email, password);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 space-y-5">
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
              placeholder="student@zameel.edu.eg"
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
              placeholder="••••••••"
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
      </div>

      {/* Quick-Test Accounts Card (works in both Live Supabase Auth & Demo Mode) */}
      <div className="rounded-2xl border border-[#4B329B]/25 bg-[#F4F1FF] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#1F2A5C]">
            {locale === "ar" ? "حسابات التجربة السريعة" : "Quick-Test Accounts"}
          </h2>
          <span className="rounded-full bg-[#4B329B] px-2.5 py-0.5 text-[10px] font-bold text-white">
            {isDemoMode ? "Demo Mode" : "Supabase Live"}
          </span>
        </div>

          <div className="space-y-2 text-xs">
            <div className="rounded-xl bg-white border border-[#E4E1D8] p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-[#14192D] flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5 text-[#4B329B]" />
                  <span>{locale === "ar" ? "حساب طالب موثق" : "Verified Student"}</span>
                </p>
                <p className="font-mono text-[11px] text-[#5A6072] mt-0.5" dir="ltr">
                  student@zameel.edu.eg / Zameel@2026
                </p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setEmail("student@zameel.edu.eg");
                  setPassword("Zameel@2026");
                  signInWithValues("student@zameel.edu.eg", "Zameel@2026");
                }}
                className="rounded-lg bg-[#1F2A5C] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#4B329B]"
              >
                {locale === "ar" ? "دخول طالب" : "Sign In"}
              </button>
            </div>

            <div className="rounded-xl bg-white border border-[#E4E1D8] p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-[#14192D] flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF6B4A]" />
                  <span>{locale === "ar" ? "حساب الإدارة (Admin)" : "Platform Admin"}</span>
                </p>
                <p className="font-mono text-[11px] text-[#5A6072] mt-0.5" dir="ltr">
                  admin@zameel.edu.eg / Admin@2026
                </p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setEmail("admin@zameel.edu.eg");
                  setPassword("Admin@2026");
                  signInWithValues("admin@zameel.edu.eg", "Admin@2026");
                }}
                className="rounded-lg bg-[#FF6B4A] px-3 py-1.5 text-[11px] font-bold text-white hover:opacity-90"
              >
                {locale === "ar" ? "دخول أدمن" : "Admin Sign In"}
              </button>
            </div>
          </div>
        </div>
    </div>
  );
}
