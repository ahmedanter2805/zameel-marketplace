import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getServerDemoSession } from "@/lib/auth/demo-session";
import { getDemoAdminOverview } from "@/lib/auth/demo-data";

export async function GET() {
  if (!isSupabaseConfigured()) {
    const demo = await getServerDemoSession();
    if (!demo) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (demo.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Administrator access required." }, { status: 403 });
    }
    return NextResponse.json(getDemoAdminOverview());
  }

  const { errorResponse, supabase } = await requireAdminUser();
  if (errorResponse || !supabase) return errorResponse!;

  const [
    { data: profiles },
    { data: products },
    { data: categories },
    { data: brands },
    { data: orders },
    { data: equipment },
    { data: bookings },
    { data: studentListings },
    { data: supportTickets },
    { data: policies },
    { data: siteSettings },
    { data: auditLogs },
  ] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("products").select("*, inventory(*)").order("created_at", { ascending: false }).limit(200),
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("brands").select("*").order("name_en"),
    supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("equipment").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("rental_bookings").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("student_listings").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("support_tickets").select("*").order("created_at", { ascending: false }).limit(100),
    supabase.from("policies").select("*"),
    supabase.from("site_settings").select("*"),
    supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100),
  ]);

  const totalRevenuePiasters = (orders ?? [])
    .filter((o) => !["cancelled", "refunded"].includes(o.status))
    .reduce((acc, o) => acc + Number(o.total_piasters ?? 0), 0);

  const rentalRevenuePiasters = (bookings ?? [])
    .filter((b) => ["confirmed", "active", "returned", "completed"].includes(b.status))
    .reduce((acc, b) => acc + Number(b.rental_subtotal_piasters ?? 0), 0);

  return NextResponse.json({
    metrics: {
      totalUsers: (profiles ?? []).length,
      verifiedUsers: (profiles ?? []).filter((p) => p.verification_status === "verified").length,
      totalProducts: (products ?? []).length,
      totalOrders: (orders ?? []).length,
      activeBookings: (bookings ?? []).filter((b) => ["confirmed", "active"].includes(b.status)).length,
      pendingListings: (studentListings ?? []).filter((l) => l.review_status === "pending_review").length,
      totalRevenuePiasters,
      rentalRevenuePiasters,
    },
    profiles: profiles ?? [],
    products: products ?? [],
    categories: categories ?? [],
    brands: brands ?? [],
    orders: orders ?? [],
    equipment: equipment ?? [],
    bookings: bookings ?? [],
    studentListings: studentListings ?? [],
    supportTickets: supportTickets ?? [],
    policies: policies ?? [],
    siteSettings: siteSettings ?? [],
    auditLogs: auditLogs ?? [],
  });
}
