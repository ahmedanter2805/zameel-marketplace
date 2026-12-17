import { NextResponse } from "next/server";
import { getCategories, getEquipmentList, getProducts } from "@/lib/data/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const limit = Math.min(20, Math.max(1, Number(searchParams.get("limit") ?? 8)));

  if (!q) {
    return NextResponse.json({ suggestions: [] });
  }

  const [products, equipment, categories] = await Promise.all([
    getProducts({ search: q }),
    getEquipmentList({ search: q }),
    getCategories(),
  ]);

  const catMatches = categories
    .filter((c) => c.name_en.toLowerCase().includes(q) || c.name_ar.toLowerCase().includes(q))
    .slice(0, 3)
    .map((c) => ({
      type: "category" as const,
      slug: c.slug,
      title_en: c.name_en,
      title_ar: c.name_ar,
    }));

  const prodMatches = products.slice(0, limit).map((p) => ({
    type: "product" as const,
    slug: p.slug,
    title_en: p.name_en,
    title_ar: p.name_ar,
  }));

  const eqMatches = equipment.slice(0, limit).map((e) => ({
    type: "equipment" as const,
    slug: e.slug,
    title_en: e.name_en,
    title_ar: e.name_ar,
  }));

  return NextResponse.json({
    suggestions: [...catMatches, ...prodMatches, ...eqMatches].slice(0, limit),
  });
}
