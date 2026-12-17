import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function GET() {
  const configured = isSupabaseConfigured();
  return NextResponse.json({
    ok: true,
    service: "zameel",
    supabaseConfigured: configured,
    onlinePaymentGateway: "pending_integration",
    timestamp: new Date().toISOString(),
  });
}
