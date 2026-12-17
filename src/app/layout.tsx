import type { Metadata, Viewport } from "next";
import { Cairo, Inter } from "next/font/google";
import "./globals.css";
import { getServerLocale } from "@/lib/i18n/server";
import { LocaleProvider } from "@/components/providers/LocaleProvider";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { createClient } from "@/lib/supabase/server";
import { getServerDemoSession } from "@/lib/auth/demo-session";
import { getCategories, getSiteSettings } from "@/lib/data/catalog";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Zameel | زميل — University Project Supplies & Equipment Rental Marketplace",
    template: "%s | Zameel زميل",
  },
  description:
    "Zameel is your university platform to buy electronic components, rent lab equipment, and share tools with fellow students safely.",
  openGraph: {
    title: "Zameel | زميل — Share More. Spend Less. Build Together.",
    description:
      "Shop Arduino, sensors, 3D printing & project supplies or rent verified equipment from Zameel and university peers.",
    type: "website",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getServerLocale();
  const [{ isLive, settings }, categories] = await Promise.all([
    getSiteSettings(),
    getCategories(),
  ]);

  let userEmail: string | null = null;
  let userRole: string | null = null;
  const supabase = await createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      userEmail = user.email ?? null;
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      userRole = profile?.role ?? "student";
    }
  } else {
    const demo = await getServerDemoSession();
    if (demo) {
      userEmail = demo.email;
      userRole = demo.role;
    }
  }

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${cairo.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F6F2] text-[#14192D]">
        <LocaleProvider initialLocale={locale}>
          <StoreProvider initialAuthenticated={Boolean(userEmail)}>
            <SiteHeader
              categories={categories}
              announcement={settings.announcement_bar}
              userEmail={userEmail}
              userRole={userRole}
              isLiveBackend={isLive}
            />
            <main className="flex-1 pb-20 md:pb-0">{children}</main>
            <SiteFooter contact={settings.contact_info} />
            <MobileBottomNav />
          </StoreProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
