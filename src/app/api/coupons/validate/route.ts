import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const code = String(body?.code ?? "").trim().toUpperCase();
  const subtotalPiasters = Math.max(0, Number(body?.subtotal_piasters ?? 0));

  if (!code) return NextResponse.json({ error: "Coupon code required." }, { status: 400 });

  if (!isSupabaseConfigured()) {
    if (code === "ZAMEEL10") {
      if (subtotalPiasters < 20000) {
        return NextResponse.json({ error: "Minimum order for ZAMEEL10 is 200 EGP." }, { status: 400 });
      }
      return NextResponse.json({
        code: "ZAMEEL10",
        discount_piasters: Math.min(15000, Math.floor((subtotalPiasters * 10) / 100)),
      });
    }
    if (code === "GRAD50") {
      if (subtotalPiasters < 60000) {
        return NextResponse.json({ error: "Minimum order for GRAD50 is 600 EGP." }, { status: 400 });
      }
      return NextResponse.json({ code: "GRAD50", discount_piasters: 5000 });
    }
    return NextResponse.json({ error: "Invalid coupon code. Try ZAMEEL10 or GRAD50." }, { status: 404 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required on the server to validate coupons." },
      { status: 503 }
    );
  }

  const { data: coupon, error } = await admin
    .from("coupons")
    .select("*")
    .ilike("code", code)
    .eq("is_active", true)
    .single();

  if (error || !coupon) {
    return NextResponse.json({ error: "Invalid or expired coupon code." }, { status: 404 });
  }

  const now = new Date();
  if (coupon.starts_at && new Date(coupon.starts_at) > now) {
    return NextResponse.json({ error: "Coupon is not active yet." }, { status: 400 });
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < now) {
    return NextResponse.json({ error: "Coupon has expired." }, { status: 400 });
  }
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
    return NextResponse.json({ error: "Coupon usage limit reached." }, { status: 400 });
  }
  if (subtotalPiasters < coupon.min_order_piasters) {
    return NextResponse.json(
      { error: `Minimum order for this coupon is ${coupon.min_order_piasters / 100} EGP.` },
      { status: 400 }
    );
  }

  let discount =
    coupon.discount_type === "percentage"
      ? Math.floor((subtotalPiasters * coupon.discount_value) / 100)
      : Math.min(coupon.discount_value, subtotalPiasters);

  if (coupon.max_discount_piasters) {
    discount = Math.min(discount, coupon.max_discount_piasters);
  }

  return NextResponse.json({
    code: coupon.code,
    discount_piasters: discount,
  });
}
