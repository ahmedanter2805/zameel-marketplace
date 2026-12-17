import { getEquipmentList, getProducts } from "@/lib/data/catalog";
import { WishlistClient } from "@/components/catalog/WishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const [products, equipment] = await Promise.all([getProducts(), getEquipmentList()]);
  return <WishlistClient products={products} equipment={equipment} />;
}
