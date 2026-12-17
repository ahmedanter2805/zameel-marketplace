export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  const configured =
    Boolean(url) &&
    Boolean(anonKey) &&
    !url.includes("your-project-ref") &&
    !anonKey.includes("your-supabase-anon-key");

  return { url, anonKey, configured };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv().configured;
}

export function getServiceRoleKey(): string {
  if (typeof window !== "undefined") {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY cannot be accessed in browser code.");
  }
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
}
