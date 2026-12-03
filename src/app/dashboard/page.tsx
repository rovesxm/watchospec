import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DashboardClient } from "@/components/auth/DashboardClient";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getSiteSettings } from "@/lib/data/site-settings";
import { isServiceRoleConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const [authUser, { settings }] = await Promise.all([
    getCurrentUserContext(),
    getSiteSettings(),
  ]);

  if (!authUser) {
    redirect("/login?next=/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        user={{
          email: authUser.email,
          fullName: authUser.profile.full_name,
          role: authUser.profile.role,
        }}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <DashboardClient
          profile={authUser.profile}
          serviceRoleConfigured={isServiceRoleConfigured()}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
