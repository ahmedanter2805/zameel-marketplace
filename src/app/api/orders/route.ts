import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";
import { checkoutSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getServerDemoSession } from "@/lib/auth/demo-session";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    const demo = await getServerDemoSession();
    if (!demo) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checkout fields." }, { status: 400 });
    }
    if (parsed.data.payment_method === "online_pending") {
      return NextResponse.json({ error: "Online payment gateway is pending integration." }, { status: 400 });
    }
    const orderNumber = `ZML-DEMO-${Date.now().toString().slice(-6)}`;
    return NextResponse.json({ order_number: orderNumber, mode: "presentation_demo" }, { status: 201 });
  }

  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const rl = checkRateLimit(`checkout:${user.id}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many checkout attempts. Please wait a minute." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid checkout fields.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Ensure server-side cart has items if client passed items_fallback from guest localStorage before login
  const fallbackItems = Array.isArray(body?.items_fallback) ? body.items_fallback : [];
  if (fallbackItems.length > 0) {
    let { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();
    if (!cart) {
      const { data: created } = await supabase
        .from("carts")
        .insert({ user_id: user.id })
        .select("id")
        .single();
      cart = created;
    }
    if (cart) {
      const { count } = await supabase
        .from("cart_items")
        .select("id", { count: "exact", head: true })
        .eq("cart_id", cart.id);

      if ((count ?? 0) === 0) {
        for (const item of fallbackItems) {
          if (item?.product_id && Number(item?.quantity) > 0) {
            await supabase.from("cart_items").insert({
              cart_id: cart.id,
              product_id: item.product_id,
              variant_id: item.variant_id ?? null,
              quantity: Math.min(99, Number(item.quantity)),
            });
          }
        }
      }
    }
  }

  const p = parsed.data;
  const { data, error } = await supabase.rpc("create_order_from_cart", {
    p_fulfillment_type: p.fulfillment_type,
    p_payment_method: p.payment_method,
    p_full_name: p.full_name,
    p_phone: p.phone,
    p_email: p.email,
    p_university_id: p.university_id ?? null,
    p_governorate: p.governorate,
    p_city: p.city,
    p_delivery_address: p.delivery_address,
    p_order_notes: p.order_notes ?? null,
    p_coupon_code: p.coupon_code ?? null,
    p_idempotency_key: p.idempotency_key ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}
