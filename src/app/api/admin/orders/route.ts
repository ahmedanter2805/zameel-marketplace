import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/guards";

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAdminUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const { order_id, status, payment_status } = body ?? {};
  if (!order_id) return NextResponse.json({ error: "order_id required" }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (status) updates.status = status;
  if (payment_status) updates.payment_status = payment_status;

  const { data: updated, error } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", order_id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json({ error: error?.message ?? "Order update failed" }, { status: 400 });
  }

  await supabase.from("notifications").insert({
    user_id: updated.user_id,
    type: "order_status",
    title_en: `Order ${updated.order_number}: ${updated.status}`,
    title_ar: `تحديث الطلب ${updated.order_number}: ${updated.status}`,
    body_en: `Your order status is now ${updated.status}.`,
    body_ar: `أصبحت حالة طلبك الآن: ${updated.status}.`,
    link_url: "/dashboard/orders",
  });

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_order_status",
    entity_type: "order",
    entity_id: order_id,
    after_data: updates,
  });

  return NextResponse.json({ order: updated });
}

export async function GET() {
  const { errorResponse, supabase } = await requireAdminUser();
  if (errorResponse || !supabase) return errorResponse!;

  const { data: orders } = await supabase
    .from("orders")
    .select("order_number, status, payment_method, payment_status, total_piasters, full_name, governorate, created_at")
    .order("created_at", { ascending: false });

  const header = "order_number,status,payment_method,payment_status,total_egp,full_name,governorate,created_at";
  const rows = (orders ?? []).map((o) =>
    [
      o.order_number,
      o.status,
      o.payment_method,
      o.payment_status,
      (Number(o.total_piasters) / 100).toFixed(2),
      `"${String(o.full_name).replace(/"/g, '""')}"`,
      `"${String(o.governorate).replace(/"/g, '""')}"`,
      o.created_at,
    ].join(",")
  );

  return new NextResponse([header, ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="zameel-orders.csv"',
    },
  });
}
