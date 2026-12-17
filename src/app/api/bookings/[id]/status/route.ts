import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { errorResponse, supabase } = await requireAuthenticatedUser();
  if (errorResponse || !supabase) return errorResponse!;

  const body = await request.json().catch(() => null);
  const nextStatus = String(body?.status ?? "").trim();
  if (!nextStatus) {
    return NextResponse.json({ error: "status is required." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("transition_booking_status", {
    p_booking_id: id,
    p_next_status: nextStatus,
    p_notes: body?.notes ?? null,
    p_return_condition: body?.return_condition ?? null,
    p_deposit_settlement: body?.deposit_settlement ?? null,
    p_deposit_refunded_piasters: body?.deposit_refunded_piasters ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}
