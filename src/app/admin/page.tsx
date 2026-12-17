import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getServerDemoSession } from "@/lib/auth/demo-session";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        redirect("/login");
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, account_status")
        .eq("id", user.id)
        .single();

      if (
        !profile ||
        !["admin", "moderator"].includes(profile.role) ||
        profile.account_status !== "active"
      ) {
        return (
          <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-3">
            <h1 className="text-2xl font-extrabold text-red-700">403 — Forbidden</h1>
            <p className="text-sm text-[#5A6072]">
              Administrator permissions are required to access this control panel.
            </p>
          </div>
        );
      }
    }
  } else {
    const demo = await getServerDemoSession();
    if (!demo) {
      redirect("/login");
    }
    if (demo.role !== "admin") {
      return (
        <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-3">
          <h1 className="text-2xl font-extrabold text-red-700">403 — Forbidden</h1>
          <p className="text-sm text-[#5A6072]">
            Administrator permissions are required. Sign in with the Admin demo account on /login.
          </p>
        </div>
      );
    }
  }

  return <AdminDashboardClient />;
}
