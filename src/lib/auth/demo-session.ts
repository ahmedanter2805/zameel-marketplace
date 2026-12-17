import crypto from "crypto";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const DEMO_COOKIE_NAME = "zameel_demo_session";

export interface DemoUserSession {
  id: string;
  email: string;
  full_name: string;
  role: "student" | "admin";
  phone: string;
  student_id: string;
  university_name_en: string;
  university_name_ar: string;
  verification_status: "verified";
}

export const DEMO_ACCOUNTS: Record<string, { password: string; user: DemoUserSession }> = {
  "student@zameel.edu.eg": {
    password: "Zameel@2026",
    user: {
      id: "00000000-0000-0000-0000-000000000101",
      email: "student@zameel.edu.eg",
      full_name: "Kirolos Milad",
      role: "student",
      phone: "01001234567",
      student_id: "25050079",
      university_name_en: "Innovation University (IU)",
      university_name_ar: "جامعة الابتكار",
      verification_status: "verified",
    },
  },
  "admin@zameel.edu.eg": {
    password: "Admin@2026",
    user: {
      id: "00000000-0000-0000-0000-000000000001",
      email: "admin@zameel.edu.eg",
      full_name: "Ahmed Khaled (Admin)",
      role: "admin",
      phone: "01000000000",
      student_id: "25050074",
      university_name_en: "Innovation University (IU)",
      university_name_ar: "جامعة الابتكار",
      verification_status: "verified",
    },
  },
};

function getDemoSecret(): string {
  return process.env.DEMO_SESSION_SECRET || "zameel-iu-bae-presentation-secret-2026";
}

export function signDemoSession(session: DemoUserSession): string {
  const payload = Buffer.from(JSON.stringify(session), "utf-8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getDemoSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyDemoSessionToken(token: string | undefined): DemoUserSession | null {
  if (!token || isSupabaseConfigured()) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getDemoSecret())
    .update(payload)
    .digest("base64url");
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as DemoUserSession;
  } catch {
    return null;
  }
}

export async function getServerDemoSession(): Promise<DemoUserSession | null> {
  if (isSupabaseConfigured()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(DEMO_COOKIE_NAME)?.value;
  return verifyDemoSessionToken(token);
}
