import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/guards";

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAdminUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const { kind } = body ?? {};

  if (kind === "setting" && body.key && body.value !== undefined) {
    const { error } = await supabase.from("site_settings").upsert({
      key: String(body.key),
      value: body.value,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (kind === "policy" && body.slug) {
    const { error } = await supabase
      .from("policies")
      .update({
        title_en: body.title_en,
        title_ar: body.title_ar,
        content_en: body.content_en,
        content_ar: body.content_ar,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("slug", body.slug);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else {
    return NextResponse.json({ error: "Invalid CMS payload" }, { status: 400 });
  }

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_cms",
    entity_type: String(kind),
    entity_id: String(body.key ?? body.slug),
    after_data: body,
  });

  return NextResponse.json({ ok: true });
}
