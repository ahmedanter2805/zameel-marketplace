import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  DEMO_ACCOUNTS,
  DEMO_COOKIE_NAME,
  signDemoSession,
  type DemoUserSession,
} from "@/lib/auth/demo-session";

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Demo auth is disabled when Supabase is configured." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const mode = body?.mode ?? "login";

  let sessionUser: DemoUserSession | null = null;

  if (mode === "register") {
    const email = String(body?.email ?? "").trim().toLowerCase();
    const fullName = String(body?.full_name ?? "").trim();
    if (!email || !fullName) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }
    sessionUser = {
      id: `demo-${Date.now()}`,
      email,
      full_name: fullName,
      role: "student",
      phone: String(body?.phone ?? "01000000000"),
      student_id: String(body?.student_id ?? "25050099"),
      university_name_en: "Innovation University (IU)",
      university_name_ar: "جامعة الابتكار",
      verification_status: "verified",
    };
  } else {
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    const match = DEMO_ACCOUNTS[email];
    if (!match || match.password !== password) {
      return NextResponse.json(
        { error: "Invalid demo email or password. Use the demo credentials shown below." },
        { status: 401 }
      );
    }
    sessionUser = match.user;
  }

  const token = signDemoSession(sessionUser);
  const response = NextResponse.json({ ok: true, user: sessionUser });
  response.cookies.set(DEMO_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(DEMO_COOKIE_NAME);
  return response;
}
