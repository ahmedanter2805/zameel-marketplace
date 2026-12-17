import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/guards";

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAdminUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const pricePiasters = Math.round(Number(body?.price_egp ?? 0) * 100);
  const compareAt = body?.compare_at_egp ? Math.round(Number(body.compare_at_egp) * 100) : null;
  const stockQty = Math.max(0, Number(body?.stock_on_hand ?? 0));

  const slug =
    String(body?.slug || body?.name_en || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString().slice(-4);

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      category_id: body.category_id,
      brand_id: body.brand_id || null,
      sku: String(body.sku).toUpperCase(),
      slug,
      name_en: String(body.name_en),
      name_ar: String(body.name_ar),
      short_desc_en: body.short_desc_en ?? null,
      short_desc_ar: body.short_desc_ar ?? null,
      description_en: body.description_en ?? null,
      description_ar: body.description_ar ?? null,
      price_piasters: pricePiasters,
      compare_at_piasters: compareAt,
      specs: body.specs ?? {},
      is_featured: Boolean(body.is_featured),
    })
    .select("*")
    .single();

  if (error || !product) {
    return NextResponse.json({ error: error?.message ?? "Failed to create product" }, { status: 400 });
  }

  await supabase.from("inventory").insert({
    product_id: product.id,
    variant_id: null,
    quantity_on_hand: stockQty,
  });

  if (body?.image_url) {
    await supabase.from("product_images").insert({
      product_id: product.id,
      url: String(body.image_url),
      is_primary: true,
    });
  }

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "create_product",
    entity_type: "product",
    entity_id: product.id,
    after_data: product,
  });

  return NextResponse.json({ product }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAdminUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const id = body?.id;
  if (!id) return NextResponse.json({ error: "Product id required." }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (body.price_egp !== undefined) updates.price_piasters = Math.round(Number(body.price_egp) * 100);
  if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);
  if (body.is_archived !== undefined) updates.is_archived = Boolean(body.is_archived);
  if (body.is_featured !== undefined) updates.is_featured = Boolean(body.is_featured);

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase.from("products").update(updates).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (body.stock_on_hand !== undefined) {
    await supabase
      .from("inventory")
      .update({ quantity_on_hand: Math.max(0, Number(body.stock_on_hand)) })
      .eq("product_id", id)
      .is("variant_id", null);
  }

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_product",
    entity_type: "product",
    entity_id: id,
    after_data: body,
  });

  return NextResponse.json({ ok: true });
}
