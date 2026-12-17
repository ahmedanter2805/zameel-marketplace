import Link from "next/link";
import { getCategories, getEquipmentList, getProducts } from "@/lib/data/catalog";
import { getServerLocale } from "@/lib/i18n/server";
import { pickLocalized } from "@/lib/i18n";
import { ProductCard } from "@/components/catalog/ProductCard";
import { EquipmentCard } from "@/components/catalog/EquipmentCard";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const locale = await getServerLocale();
  const query = q.trim();

  const [products, equipment, categories] = await Promise.all([
    getProducts({ search: query }),
    getEquipmentList({ search: query }),
    getCategories(),
  ]);

  const matchingCategories = query
    ? categories.filter(
        (c) =>
          c.name_en.toLowerCase().includes(query.toLowerCase()) ||
          c.name_ar.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">
          {locale === "ar" ? `نتائج البحث عن: "${query}"` : `Search Results for "${query}"`}
        </h1>
        <p className="text-sm text-[#5A6072] mt-1">
          {products.length + equipment.length + matchingCategories.length}{" "}
          {locale === "ar" ? "نتيجة مطابقة" : "matching results"}
        </p>
      </div>

      {matchingCategories.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-extrabold text-base text-[#151D42]">
            {locale === "ar" ? "الأقسام" : "Categories"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {matchingCategories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                className="rounded-xl border border-[#E4E1D8] bg-white px-4 py-2 text-xs font-bold text-[#1F2A5C] hover:border-[#4B329B]"
              >
                {pickLocalized(c as unknown as Record<string, unknown>, "name", locale)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-extrabold text-lg text-[#151D42]">
            {locale === "ar" ? "منتجات المتجر" : "Store Products"} ({products.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {equipment.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-extrabold text-lg text-[#151D42]">
            {locale === "ar" ? "معدات التأجير وسوق الطلاب" : "Rental & Student Equipment"} ({equipment.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {equipment.map((e) => (
              <EquipmentCard key={e.id} equipment={e} />
            ))}
          </div>
        </section>
      )}

      {products.length === 0 && equipment.length === 0 && matchingCategories.length === 0 && (
        <div className="rounded-2xl border border-[#E4E1D8] bg-white p-12 text-center space-y-3">
          <p className="font-bold text-base">
            {locale === "ar"
              ? "لم يتم العثور على نتائج مطابقة."
              : "No matching products, equipment, or categories found."}
          </p>
          <Link
            href="/shop"
            className="inline-block rounded-xl bg-[#1F2A5C] px-5 py-2.5 text-sm font-bold text-white"
          >
            {locale === "ar" ? "تصفح المتجر" : "Browse Store"}
          </Link>
        </div>
      )}
    </div>
  );
}
