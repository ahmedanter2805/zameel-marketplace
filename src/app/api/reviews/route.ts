import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";
import { reviewSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review input." }, { status: 400 });
  }

  const r = parsed.data;
  let verified = false;
  if (r.target_type === "product" && r.product_id) {
    const { data: ord } = await supabase
      .from("order_items")
      .select("id, order:orders!inner(user_id, status)")
      .eq("product_id", r.product_id)
      .limit(1);
    verified = Boolean(ord && ord.length > 0);
  } else if (r.target_type === "equipment" && r.equipment_id) {
    const { data: b } = await supabase
      .from("rental_bookings")
      .select("id")
      .eq("equipment_id", r.equipment_id)
      .eq("renter_id", user.id)
      .in("status", ["returned", "completed"])
      .limit(1);
    verified = Boolean(b && b.length > 0);
  }

  const { data: created, error } = await supabase
    .from("reviews")
    .insert({
      user_id: user.id,
      target_type: r.target_type,
      product_id: r.target_type === "product" ? r.product_id : null,
      equipment_id: r.target_type === "equipment" ? r.equipment_id : null,
      rating: r.rating,
      title: r.title ?? null,
      comment: r.comment,
      is_verified_transaction: verified,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ review: created }, { status: 201 });
}
