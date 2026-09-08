import { AppChromeProvider } from "@/components/layout/app-chrome";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { Sidebar } from "@/components/layout/sidebar";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userName = "Andi Darma";
  let userRole = "Admin Finance";

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("users")
        .select("name, role")
        .eq("id", user.id)
        .maybeSingle();
      userName = profile?.name || user.email || userName;
      if (profile?.role) userRole = profile.role;
    }
  }

  return (
    <AppChromeProvider
      value={{ authEnabled: isSupabaseConfigured, userName, userRole }}
    >
      <div className="flex h-dvh overflow-hidden bg-page">
        <Sidebar />
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-24 md:pb-0">
          {children}
        </main>
        <MobileTabBar />
      </div>
    </AppChromeProvider>
  );
}
