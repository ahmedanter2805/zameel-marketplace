import { getBrands, getCategories, getProducts } from "@/lib/data/catalog";
import { ShopBrowser } from "@/components/catalog/ShopBrowser";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [products, categories, brands] = await Promise.all([
    getProducts(),
    getCategories(),
    getBrands(),
  ]);

  return <ShopBrowser products={products} categories={categories} brands={brands} />;
}
