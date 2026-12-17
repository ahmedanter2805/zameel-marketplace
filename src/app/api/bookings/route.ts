import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";
import { rentalBookingSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const rl = checkRateLimit(`booking:${user.id}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many booking requests. Please slow down." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = rentalBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid rental booking input.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const b = parsed.data;
  const { data, error } = await supabase.rpc("create_rental_booking", {
    p_equipment_id: b.equipment_id,
    p_start_date: b.start_date,
    p_end_date: b.end_date,
    p_payment_method: b.payment_method,
    p_renter_notes: b.renter_notes ?? null,
    p_idempotency_key: b.idempotency_key ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}
