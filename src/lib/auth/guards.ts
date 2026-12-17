import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function requireAuthenticatedUser() {
  if (!isSupabaseConfigured()) {
    return {
      errorResponse: NextResponse.json(
        { error: "Supabase backend is not configured yet. See .env.example and SETUP.md." },
        { status: 503 }
      ),
      supabase: null,
      user: null,
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      errorResponse: NextResponse.json({ error: "Database client unavailable." }, { status: 503 }),
      supabase: null,
      user: null,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      errorResponse: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
      supabase: null,
      user: null,
    };
  }

  return { errorResponse: null, supabase, user };
}

export async function requireAdminUser() {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse || !auth.supabase || !auth.user) {
    return { ...auth, profile: null };
  }

  const { data: profile, error } = await auth.supabase
    .from("profiles")
    .select("id, role, account_status, full_name")
    .eq("id", auth.user.id)
    .single();

  if (
    error ||
    !profile ||
    !["admin", "moderator"].includes(profile.role) ||
    profile.account_status !== "active"
  ) {
    return {
      errorResponse: NextResponse.json({ error: "Forbidden: Administrator access required." }, { status: 403 }),
      supabase: null,
      user: null,
      profile: null,
    };
  }

  return { errorResponse: null, supabase: auth.supabase, user: auth.user, profile };
}
