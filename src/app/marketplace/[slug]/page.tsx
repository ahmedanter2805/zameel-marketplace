import { notFound } from "next/navigation";
import { getEquipmentBySlug, getSiteSettings } from "@/lib/data/catalog";
import { EquipmentDetailBooking } from "@/components/rentals/EquipmentDetailBooking";

export const dynamic = "force-dynamic";

export default async function StudentListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ equipment, bookedRanges, reviews }, { settings }] = await Promise.all([
    getEquipmentBySlug(slug),
    getSiteSettings(),
  ]);

  if (!equipment) notFound();

  return (
    <EquipmentDetailBooking
      equipment={equipment}
      bookedRanges={bookedRanges}
      initialReviews={reviews}
      serviceFeePercent={settings.rental_rules.platform_service_fee_percent ?? 5}
    />
  );
}
