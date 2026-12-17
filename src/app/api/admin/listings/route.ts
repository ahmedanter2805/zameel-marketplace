import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/guards";

export async function PATCH(request: Request) {
  const { errorResponse, supabase } = await requireAdminUser();
  if (errorResponse || !supabase) return errorResponse!;

  const body = await request.json().catch(() => null);
  const listingId = body?.listing_id;
  const decision = body?.decision;
  const feedback = body?.feedback ?? null;

  if (!listingId || !decision) {
    return NextResponse.json({ error: "listing_id and decision required" }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("review_student_listing", {
    p_listing_id: listingId,
    p_decision: decision,
    p_feedback: feedback,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
