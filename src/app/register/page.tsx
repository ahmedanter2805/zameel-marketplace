"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { createClient } from "@/lib/supabase/client";
import type { Faculty, University } from "@/lib/types";

export default function RegisterPage() {
  const { locale, t } = useLocale();
  const router = useRouter();
  const [universities, setUniversities] = useState<University[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [facultyId, setFacultyId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [gradYear, setGradYear] = useState("2027");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/universities")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.universities)) setUniversities(d.universities);
        if (Array.isArray(d.faculties)) setFaculties(d.faculties);
      })
      .catch(() => {});
  }, []);

  const filteredFaculties = faculties.filter((f) => f.university_id === universityId);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    if (!supabase) {
      setLoading(true);
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "register",
          full_name: fullName,
          email,
          phone,
          student_id: studentId,
        }),
      });
      setLoading(false);
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Registration failed.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setLoading(true);
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: fullName,
          phone,
          university_id: universityId || null,
          faculty_id: facultyId || null,
          student_id: studentId,
          graduation_year: gradYear,
          preferred_locale: locale,
        },
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    setSuccess(
      locale === "ar"
        ? "تم إنشاء الحساب! يرجى مراجعة بريدك الإلكتروني لتأكيد الحساب."
        : "Account created! Please check your email inbox to verify your account."
    );
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="rounded-2xl border border-[#E4E1D8] bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-xl bg-[#4B329B] text-white flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-[#FFC857]" />
          </div>
          <h1 className="text-xl font-extrabold text-[#151D42]">{t.auth.registerTitle}</h1>
        </div>

        <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">{t.auth.fullName}</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            />
          </div>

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
            <label className="block text-xs font-bold mb-1">{t.auth.phone}</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.university}</label>
            <select
              value={universityId}
              onChange={(e) => {
                setUniversityId(e.target.value);
                setFacultyId("");
              }}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            >
              <option value="">{locale === "ar" ? "اختر الجامعة" : "Select University"}</option>
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {locale === "ar" ? u.name_ar : u.name_en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.faculty}</label>
            <select
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            >
              <option value="">{locale === "ar" ? "اختر الكلية" : "Select Faculty"}</option>
              {filteredFaculties.map((f) => (
                <option key={f.id} value={f.id}>
                  {locale === "ar" ? f.name_ar : f.name_en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.studentId}</label>
            <input
              type="text"
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g. 25050079"
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.gradYear}</label>
            <input
              type="number"
              min={2024}
              max={2035}
              value={gradYear}
              onChange={(e) => setGradYear(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">{t.auth.password}</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2.5 text-sm"
            />
          </div>

          {error && (
            <div className="sm:col-span-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="sm:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-2 rounded-xl bg-[#1F2A5C] py-3 text-sm font-bold text-white hover:bg-[#4B329B] disabled:opacity-50"
          >
            {loading ? t.common.loading : t.auth.signUpBtn}
          </button>
        </form>

        <p className="text-center text-xs text-[#5A6072]">
          {t.auth.hasAccount}{" "}
          <Link href="/login" className="font-bold text-[#4B329B] hover:underline">
            {t.auth.signInBtn}
          </Link>
        </p>
      </div>
    </div>
  );
}
