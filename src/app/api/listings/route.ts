import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";
import { studentListingSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getServerDemoSession } from "@/lib/auth/demo-session";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    const demo = await getServerDemoSession();
    if (!demo) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    const body = await request.json().catch(() => null);
    const parsed = studentListingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid student listing data." }, { status: 400 });
    }
    return NextResponse.json(
      {
        listing: {
          id: `demo-lst-${Date.now()}`,
          review_status: "pending_review",
        },
        mode: "presentation_demo",
      },
      { status: 201 }
    );
  }

  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const rl = checkRateLimit(`listing:${user.id}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = studentListingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid student listing data.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const l = parsed.data;
  const { data: created, error } = await supabase
    .from("student_listings")
    .insert({
      owner_id: user.id,
      category_id: l.category_id,
      title_en: l.title_en,
      title_ar: l.title_ar,
      description_en: l.description_en,
      description_ar: l.description_ar,
      specs: l.specs,
      condition_status: l.condition_status,
      daily_rate_piasters: Math.round(l.daily_rate_egp * 100),
      deposit_piasters: Math.round(l.deposit_egp * 100),
      available_from: l.available_from ?? null,
      available_until: l.available_until ?? null,
      pickup_location_en: l.pickup_location_en,
      pickup_location_ar: l.pickup_location_ar,
      rental_rules_en: l.rental_rules_en ?? null,
      rental_rules_ar: l.rental_rules_ar ?? null,
      contact_method: l.contact_method,
      review_status: "pending_review",
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json({ error: error?.message ?? "Failed to create listing." }, { status: 400 });
  }

  if (l.image_urls.length > 0) {
    await supabase.from("listing_images").insert(
      l.image_urls.map((url, idx) => ({
        listing_id: created.id,
        url,
        sort_order: idx,
        is_primary: idx === 0,
      }))
    );
  }

  return NextResponse.json({ listing: created }, { status: 201 });
}
