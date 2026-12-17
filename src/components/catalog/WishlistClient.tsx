"use client";

import { Heart } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/catalog/ProductCard";
import { EquipmentCard } from "@/components/catalog/EquipmentCard";
import type { Equipment, Product } from "@/lib/types";

export function WishlistClient({
  products,
  equipment,
}: {
  products: Product[];
  equipment: Equipment[];
}) {
  const { locale, t } = useLocale();
  const { wishlist } = useStore();

  const savedProducts = products.filter((p) =>
    wishlist.some((w) => w.target_type === "product" && w.product_id === p.id)
  );
  const savedEquipment = equipment.filter((e) =>
    wishlist.some((w) => w.target_type === "equipment" && w.equipment_id === e.id)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="flex items-center gap-3">
        <Heart className="h-7 w-7 text-[#FF6B4A]" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">
          {t.nav.wishlist}
        </h1>
      </div>

      {savedProducts.length === 0 && savedEquipment.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E1D8] bg-white p-12 text-center text-sm text-[#5A6072]">
          {locale === "ar" ? "قائمة المفضلة فارغة حالياً." : "Your wishlist is empty."}
        </div>
      ) : (
        <>
          {savedProducts.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-extrabold text-lg text-[#151D42]">
                {locale === "ar" ? "منتجات المتجر" : "Saved Products"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {savedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
          {savedEquipment.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-extrabold text-lg text-[#151D42]">
                {locale === "ar" ? "معدات التأجير" : "Saved Equipment"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {savedEquipment.map((e) => (
                  <EquipmentCard key={e.id} equipment={e} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
