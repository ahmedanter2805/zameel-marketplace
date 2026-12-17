import { notFound } from "next/navigation";
import { getBrands, getCategories, getProducts } from "@/lib/data/catalog";
import { getServerLocale } from "@/lib/i18n/server";
import { pickLocalized } from "@/lib/i18n";
import { ShopBrowser } from "@/components/catalog/ShopBrowser";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const [products, categories, brands] = await Promise.all([
    getProducts(),
    getCategories(),
    getBrands(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <ShopBrowser
      products={products}
      categories={categories}
      brands={brands}
      initialCategorySlug={slug}
      pageTitle={pickLocalized(category as unknown as Record<string, unknown>, "name", locale)}
      pageSubtitle={pickLocalized(category as unknown as Record<string, unknown>, "description", locale)}
    />
  );
}
