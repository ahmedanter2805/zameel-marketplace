"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Wrench, Users, User } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useStore } from "@/components/providers/StoreProvider";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLocale();
  const { isAuthenticated } = useStore();

  const items = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/shop", label: t.nav.shop, icon: ShoppingBag },
    { href: "/rentals", label: t.nav.rentals, icon: Wrench },
    { href: "/marketplace", label: t.nav.marketplace, icon: Users },
    {
      href: isAuthenticated ? "/dashboard" : "/login",
      label: isAuthenticated ? t.nav.account : t.nav.login,
      icon: User,
    },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-[#E4E1D8] bg-white/95 backdrop-blur-md">
      <div className="grid grid-cols-5 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold ${
                active ? "text-[#4B329B]" : "text-[#5A6072]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
