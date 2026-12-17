import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getServerDemoSession } from "@/lib/auth/demo-session";
import { getDemoDashboardData } from "@/lib/auth/demo-data";

export async function GET() {
  if (!isSupabaseConfigured()) {
    const demo = await getServerDemoSession();
    if (!demo) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    return NextResponse.json(getDemoDashboardData(demo));
  }

  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const [
    { data: profile },
    { data: orders },
    { data: myBookings },
    { data: receivedRequests },
    { data: listings },
    { data: addresses },
    { data: notifications },
    { data: tickets },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("rental_bookings").select("*").eq("renter_id", user.id).order("created_at", { ascending: false }),
    supabase.from("rental_bookings").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
    supabase.from("student_listings").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
    supabase.from("addresses").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
    supabase.from("support_tickets").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    profile: profile ?? null,
    orders: orders ?? [],
    myBookings: myBookings ?? [],
    receivedRequests: receivedRequests ?? [],
    listings: listings ?? [],
    addresses: addresses ?? [],
    notifications: notifications ?? [],
    tickets: tickets ?? [],
  });
}
