import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { supportTicketSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = supportTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid support request." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ticket_number: `TKT-${Date.now().toString().slice(-6)}`,
        mode: "presentation_demo",
      },
      { status: 201 }
    );
  }

  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable." }, { status: 503 });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rl = checkRateLimit(`support:${user?.id ?? parsed.data.email}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many support requests." }, { status: 429 });
  }

  const ticketNumber = `TKT-${Date.now().toString().slice(-6)}`;
  const { data, error } = await supabase
    .from("support_tickets")
    .insert({
      ticket_number: ticketNumber,
      user_id: user?.id ?? null,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? null,
      category: parsed.data.category,
      subject: parsed.data.subject,
      message: parsed.data.message,
      related_entity_type: parsed.data.related_entity_type ?? null,
      related_entity_id: parsed.data.related_entity_id ?? null,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ticket_number: data.ticket_number, ticket: data }, { status: 201 });
}
