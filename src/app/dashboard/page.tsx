import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/auth/DashboardClient";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { isServiceRoleConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const authUser = await getCurrentUserContext();

  if (!authUser) {
    redirect("/login?next=/dashboard");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <DashboardClient
        profile={authUser.profile}
        serviceRoleConfigured={isServiceRoleConfigured()}
      />
    </div>
  );
}
