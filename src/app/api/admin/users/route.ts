import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/guards";

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAdminUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const { user_id, verification_status, account_status, role, verification_notes } = body ?? {};
  if (!user_id) return NextResponse.json({ error: "user_id required" }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (verification_status) updates.verification_status = verification_status;
  if (account_status) updates.account_status = account_status;
  if (role) updates.role = role;
  if (verification_notes !== undefined) updates.verification_notes = verification_notes;

  const { data: updated, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user_id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (verification_status) {
    await supabase.from("notifications").insert({
      user_id,
      type: "account_verification",
      title_en: `University Verification: ${verification_status}`,
      title_ar: `تحديث توثيق الجامعة: ${verification_status}`,
      body_en: verification_notes ?? "Your university verification status has been updated.",
      body_ar: verification_notes ?? "تم تحديث حالة توثيق حسابك الجامعي.",
      link_url: "/dashboard",
    });
  }

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_user_profile_admin",
    entity_type: "profile",
    entity_id: user_id,
    after_data: updates,
  });

  return NextResponse.json({ profile: updated });
}
