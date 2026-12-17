import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const { data, error } = await supabase
    .from("addresses")
    .insert({
      user_id: user.id,
      label: String(body?.label ?? "Campus"),
      full_name: String(body?.full_name ?? "Student"),
      phone: String(body?.phone ?? ""),
      governorate: String(body?.governorate ?? "Cairo"),
      city: String(body?.city ?? ""),
      street_address: String(body?.street_address ?? ""),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ address: data }, { status: 201 });
}
