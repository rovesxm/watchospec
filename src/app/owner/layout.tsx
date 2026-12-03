import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { OwnerShell } from "@/components/owner/OwnerShell";
import ForbiddenPage from "@/app/forbidden/page";

export const metadata: Metadata = {
  title: "Owner Admin Panel",
  robots: { index: false, follow: false },
};

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const verification = await verifyOwnerServerSide();

  if (!verification.ok) {
    if (verification.status === 401) {
      redirect("/login?reason=owner_required&next=/owner");
    }
    return <ForbiddenPage />;
  }

  return (
    <OwnerShell ownerEmail={verification.context.email}>
      {children}
    </OwnerShell>
  );
}
