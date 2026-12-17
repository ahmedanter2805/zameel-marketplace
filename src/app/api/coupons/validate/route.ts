import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured. Coupons are validated on the database server." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const code = String(body?.code ?? "").trim().toUpperCase();
  const subtotalPiasters = Math.max(0, Number(body?.subtotal_piasters ?? 0));

  if (!code) return NextResponse.json({ error: "Coupon code required." }, { status: 400 });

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
