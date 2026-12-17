import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data: wl } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .single();
  if (!wl) return NextResponse.json({ items: [] });

  const { data: items } = await supabase
    .from("wishlist_items")
    .select("target_type, product_id, equipment_id")
    .eq("wishlist_id", wl.id);

  return NextResponse.json({ items: items ?? [] });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const targetType = body?.target_type === "equipment" ? "equipment" : "product";
  const itemId = body?.item_id;
  if (!itemId) return NextResponse.json({ error: "item_id required" }, { status: 400 });

  let { data: wl } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!wl) {
    const { data: created } = await supabase
      .from("wishlists")
      .insert({ user_id: user.id })
      .select("id")
      .single();
    wl = created;
  }
  if (!wl) return NextResponse.json({ error: "Wishlist unavailable" }, { status: 500 });

  await supabase.from("wishlist_items").insert({
    wishlist_id: wl.id,
    target_type: targetType,
    product_id: targetType === "product" ? itemId : null,
    equipment_id: targetType === "equipment" ? itemId : null,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const targetType = body?.target_type === "equipment" ? "equipment" : "product";
  const itemId = body?.item_id;

  const { data: wl } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .single();
  if (!wl || !itemId) return NextResponse.json({ ok: true });

  const col = targetType === "product" ? "product_id" : "equipment_id";
  await supabase.from("wishlist_items").delete().eq("wishlist_id", wl.id).eq(col, itemId);
  return NextResponse.json({ ok: true });
}
