import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/guards";

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAdminUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const slug =
    String(body?.name_en ?? "equipment")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString().slice(-4);

  const { data: eq, error } = await supabase
    .from("equipment")
    .insert({
      owner_type: "platform",
      category_id: body.category_id,
      slug,
      name_en: String(body.name_en),
      name_ar: String(body.name_ar),
      description_en: String(body.description_en),
      description_ar: String(body.description_ar),
      daily_rate_piasters: Math.round(Number(body.daily_rate_egp) * 100),
      deposit_piasters: Math.round(Number(body.deposit_egp ?? 0) * 100),
      condition_status: body.condition_status ?? "like_new",
      pickup_location_en: String(body.pickup_location_en ?? "Zameel Hub"),
      pickup_location_ar: String(body.pickup_location_ar ?? "مركز زميل"),
      is_available: true,
      is_active: true,
    })
    .select("*")
    .single();

  if (error || !eq) {
    return NextResponse.json({ error: error?.message ?? "Failed to add equipment" }, { status: 400 });
  }

  if (body?.image_url) {
    await supabase.from("equipment_images").insert({
      equipment_id: eq.id,
      url: String(body.image_url),
      is_primary: true,
    });
  }

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "create_platform_equipment",
    entity_type: "equipment",
    entity_id: eq.id,
    after_data: eq,
  });

  return NextResponse.json({ equipment: eq }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAdminUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const { equipment_id, is_available, block_start, block_end, block_reason } = body ?? {};

  if (equipment_id && is_available !== undefined) {
    await supabase
      .from("equipment")
      .update({ is_available: Boolean(is_available) })
      .eq("id", equipment_id);
  }

  if (equipment_id && block_start && block_end) {
    await supabase.from("equipment_availability").insert({
      equipment_id,
      start_date: block_start,
      end_date: block_end,
      block_type: "maintenance",
      reason: block_reason ?? "Admin maintenance block",
      created_by: user.id,
    });
  }

  return NextResponse.json({ ok: true });
}
