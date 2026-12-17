import { createClient } from "@supabase/supabase-js";
import { getServiceRoleKey, getSupabaseEnv } from "./env";

export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("Admin Supabase client is strictly server-only.");
  }
  const { url, configured } = getSupabaseEnv();
  const serviceKey = getServiceRoleKey();
  if (!configured || !serviceKey || serviceKey.includes("your-supabase-service-role-key")) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
