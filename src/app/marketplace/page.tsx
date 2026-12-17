import { getCategories, getEquipmentList } from "@/lib/data/catalog";
import { RentalCatalogBrowser } from "@/components/rentals/RentalCatalogBrowser";

export const dynamic = "force-dynamic";

export default async function StudentMarketplacePage() {
  const [equipment, categories] = await Promise.all([
    getEquipmentList({ ownerType: "student" }),
    getCategories(),
  ]);

  return (
    <RentalCatalogBrowser
      equipment={equipment}
      categories={categories}
      mode="student_marketplace"
    />
  );
}
