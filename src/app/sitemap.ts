import type { MetadataRoute } from "next";
import { getCategories, getEquipmentList, getProducts } from "@/lib/data/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zameel.edu.eg";
  const [products, categories, equipment] = await Promise.all([
    getProducts(),
    getCategories(),
    getEquipmentList(),
  ]);

  const staticRoutes = [
    "",
    "/shop",
    "/rentals",
    "/marketplace",
    "/about",
    "/contact",
    "/faq",
    "/track-order",
    "/policies/terms",
    "/policies/privacy",
    "/policies/rental-policy",
    "/policies/return-refund",
    "/policies/safety-verification",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  const productRoutes = products.map((p) => ({
    url: `${base}/product/${p.slug}`,
    lastModified: new Date(),
  }));

  const catRoutes = categories.map((c) => ({
    url: `${base}/category/${c.slug}`,
    lastModified: new Date(),
  }));

  const rentalRoutes = equipment.map((e) => ({
    url: `${base}/rentals/${e.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...catRoutes, ...productRoutes, ...rentalRoutes];
}
