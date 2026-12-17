import {
  getCategories,
  getEquipmentList,
  getProducts,
  getSiteSettings,
} from "@/lib/data/catalog";
import { HomeClientSections } from "@/components/home/HomeClientSections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ settings }, categories, featuredProducts, platformEquipment, studentEquipment] =
    await Promise.all([
      getSiteSettings(),
      getCategories(),
      getProducts({ featuredOnly: true }),
      getEquipmentList({ ownerType: "platform" }),
      getEquipmentList({ ownerType: "student" }),
    ]);

  return (
    <HomeClientSections
      categories={categories}
      featuredProducts={featuredProducts}
      platformEquipment={platformEquipment}
      studentEquipment={studentEquipment}
      heroConfig={settings.homepage_config}
    />
  );
}
