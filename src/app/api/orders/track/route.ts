import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase backend not configured." }, { status: 503 });
  }
  const { searchParams } = new URL(request.url);
  const orderNum = (searchParams.get("order") ?? "").trim().toUpperCase();
  if (!orderNum) {
    return NextResponse.json({ error: "Order number required." }, { status: 400 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Server configuration incomplete." }, { status: 503 });
  }

  // Expose ONLY safe status fields (never expose PII like address, phone, email)
  const { data: order, error } = await admin
    .from("orders")
    .select("order_number, status, fulfillment_type, payment_method, payment_status, total_piasters, created_at")
    .eq("order_number", orderNum)
    .single();

  if (error || !order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order });
}
