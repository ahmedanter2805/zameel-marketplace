import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { FALLBACK_UNIVERSITIES } from "@/lib/data/catalog-fallback";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      universities: FALLBACK_UNIVERSITIES,
      faculties: [
        {
          id: "fac-1",
          university_id: FALLBACK_UNIVERSITIES[0].id,
          name_en: "Faculty of Business Administration & Economics (BAE-IU)",
          name_ar: "كلية إدارة الأعمال والاقتصاد",
        },
        {
          id: "fac-2",
          university_id: FALLBACK_UNIVERSITIES[0].id,
          name_en: "Faculty of Engineering & Technology",
          name_ar: "كلية الهندسة والتكنولوجيا",
        },
      ],
    });
  }

  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ universities: FALLBACK_UNIVERSITIES, faculties: [] });

  const [{ data: universities }, { data: faculties }] = await Promise.all([
    supabase.from("universities").select("*").eq("is_active", true).order("name_en"),
    supabase.from("faculties").select("*").eq("is_active", true).order("name_en"),
  ]);

  return NextResponse.json({
    universities: universities ?? FALLBACK_UNIVERSITIES,
    faculties: faculties ?? [],
  });
}
