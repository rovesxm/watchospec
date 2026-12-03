import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { isGoogleAuthConfigured, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Create Account",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <AuthForm
        mode="register"
        supabaseReady={isSupabaseConfigured()}
        googleReady={isGoogleAuthConfigured()}
      />
    </div>
  );
}
