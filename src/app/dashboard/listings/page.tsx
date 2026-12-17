import { getCategories } from "@/lib/data/catalog";
import { UserDashboardClient } from "@/components/dashboard/UserDashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardListingsPage() {
  const categories = await getCategories();
  return <UserDashboardClient initialTab="listings" categories={categories} />;
}
