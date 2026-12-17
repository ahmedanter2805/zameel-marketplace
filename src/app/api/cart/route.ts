import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!cart) return NextResponse.json({ items: [] });

  const { data: items } = await supabase
    .from("cart_items")
    .select(
      `id, product_id, variant_id, quantity,
      product:products(*, product_images(*), inventory(*)),
      variant:product_variants(*)`
    )
    .eq("cart_id", cart.id);

  return NextResponse.json({ items: items ?? [] });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const productId = body?.product_id;
  const variantId = body?.variant_id ?? null;
  const quantity = Math.max(1, Math.min(99, Number(body?.quantity ?? 1)));

  if (!productId) {
    return NextResponse.json({ error: "product_id is required" }, { status: 400 });
  }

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

  if (!cart) {
    return NextResponse.json({ error: "Could not initialize cart" }, { status: 500 });
  }

  let existingQuery = supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cart.id)
    .eq("product_id", productId);

  existingQuery = variantId
    ? existingQuery.eq("variant_id", variantId)
    : existingQuery.is("variant_id", null);

  const { data: existing } = await existingQuery.maybeSingle();

  if (existing) {
    await supabase
      .from("cart_items")
      .update({ quantity: existing.quantity + quantity })
      .eq("id", existing.id);
  } else {
    await supabase.from("cart_items").insert({
      cart_id: cart.id,
      product_id: productId,
      variant_id: variantId,
      quantity,
    });
  }

  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const productId = body?.product_id;
  const variantId = body?.variant_id ?? null;
  const quantity = Number(body?.quantity ?? 0);

  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!cart || !productId) {
    return NextResponse.json({ error: "Cart or product not found" }, { status: 400 });
  }

  let match = supabase
    .from("cart_items")
    .select("id")
    .eq("cart_id", cart.id)
    .eq("product_id", productId);

  match = variantId ? match.eq("variant_id", variantId) : match.is("variant_id", null);
  const { data: item } = await match.maybeSingle();
  if (!item) return NextResponse.json({ ok: true });

  if (quantity <= 0) {
    await supabase.from("cart_items").delete().eq("id", item.id);
  } else {
    await supabase.from("cart_items").update({ quantity }).eq("id", item.id);
  }

  return NextResponse.json({ ok: true });
}
