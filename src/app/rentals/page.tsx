import { getCategories, getEquipmentList } from "@/lib/data/catalog";
import { RentalCatalogBrowser } from "@/components/rentals/RentalCatalogBrowser";

export const dynamic = "force-dynamic";

export default async function RentalsPage() {
  const [equipment, categories] = await Promise.all([
    getEquipmentList(),
    getCategories(),
  ]);

  return <RentalCatalogBrowser equipment={equipment} categories={categories} mode="all_rentals" />;
}
