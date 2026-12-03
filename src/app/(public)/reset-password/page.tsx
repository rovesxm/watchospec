import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { isGoogleAuthConfigured, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <AuthForm
        mode="reset"
        supabaseReady={isSupabaseConfigured()}
        googleReady={isGoogleAuthConfigured()}
      />
    </div>
  );
}
