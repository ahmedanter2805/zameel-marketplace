import { cookies } from "next/headers";
import type { Locale } from "@/lib/types";

export const LOCALE_COOKIE = "zameel_locale";

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const val = cookieStore.get(LOCALE_COOKIE)?.value;
  return val === "en" ? "en" : "ar";
}
