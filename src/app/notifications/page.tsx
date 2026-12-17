import { getCategories } from "@/lib/data/catalog";
import { UserDashboardClient } from "@/components/dashboard/UserDashboardClient";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const categories = await getCategories();
  return <UserDashboardClient initialTab="notifications" categories={categories} />;
}
