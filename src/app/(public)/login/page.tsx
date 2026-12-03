import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { isGoogleAuthConfigured, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; next?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <AuthForm
        mode="login"
        supabaseReady={isSupabaseConfigured()}
        googleReady={isGoogleAuthConfigured()}
        reason={params.reason}
        nextPath={params.next}
      />
    </div>
  );
}
