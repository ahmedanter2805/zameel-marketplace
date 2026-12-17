import { ar } from "./ar";
import { en, type Dictionary } from "./en";
import type { Locale } from "@/lib/types";

export type { Dictionary };

export function getDictionary(locale: Locale): Dictionary {
  return locale === "ar" ? ar : en;
}

export function pickLocalized<T extends Record<string, unknown>>(
  obj: T,
  fieldBase: string,
  locale: Locale
): string {
  const primary = obj[`${fieldBase}_${locale}`];
  const fallback = obj[`${fieldBase}_${locale === "ar" ? "en" : "ar"}`];
  if (typeof primary === "string" && primary.trim().length > 0) return primary;
  if (typeof fallback === "string") return fallback;
  return "";
}
