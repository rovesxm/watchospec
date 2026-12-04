"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Badge, Button, Card, Input } from "@/components/ui";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { loginSchema, registerSchema, forgotPasswordSchema } from "@/lib/validation/auth";

export function AuthForm({
  mode,
  supabaseReady,
  googleReady,
  reason,
  nextPath = "/dashboard",
}: {
  mode: "login" | "register" | "forgot" | "reset";
  supabaseReady: boolean;
  googleReady: boolean;
  reason?: string;
  nextPath?: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!supabaseReady) {
      setErrorMsg(
        "Supabase Auth is not configured yet. Add your project keys to .env.local."
      );
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg("Unable to initialize authentication client.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const parsed = loginSchema.safeParse({ email, password });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid input.");
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        const safeNext =
          nextPath.startsWith("/") && !nextPath.startsWith("//")
            ? nextPath
            : "/dashboard";
        router.push(safeNext);
        router.refresh();
      } else if (mode === "register") {
        const parsed = registerSchema.safeParse({
          fullName,
          email,
          password,
          confirmPassword,
        });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid input.");
          return;
        }
        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            data: { full_name: parsed.data.fullName },
            emailRedirectTo: `${window.location.origin}/api/auth/callback`,
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        setSuccessMsg(
          "Account created. Please check your inbox to verify your email address before signing in."
        );
      } else if (mode === "forgot") {
        const parsed = forgotPasswordSchema.safeParse({ email });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid email.");
          return;
        }
        const { error } = await supabase.auth.resetPasswordForEmail(
          parsed.data.email,
          { redirectTo: `${window.location.origin}/reset-password` }
        );
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        setSuccessMsg(
          "If an account exists for that email, a password reset link has been sent."
        );
      } else if (mode === "reset") {
        if (password.length < 8 || password !== confirmPassword) {
          setErrorMsg("Passwords must match and be at least 8 characters.");
          return;
        }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        setSuccessMsg("Password updated. Redirecting to your account…");
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1200);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!supabaseReady || !googleReady) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  };

  const titleMap = {
    login: "Sign in to WatchoSpec",
    register: "Create your WatchoSpec account",
    forgot: "Reset your password",
    reset: "Choose a new password",
  };

  return (
    <Card variant="surface" className="mx-auto w-full max-w-md p-6 sm:p-8 space-y-5">
      <div className="space-y-1.5">
        <p className="editorial-kicker">Account Access</p>
        <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
          {titleMap[mode]}
        </h1>
      </div>

      {reason === "owner_required" && (
        <Alert variant="warning" title="Owner Authentication Required">
          Sign in with the verified owner email to access the private{" "}
          <code>/owner</code> Admin Panel.
        </Alert>
      )}

      {!supabaseReady && (
        <Alert variant="warning" title="Supabase Auth: Not configured">
          Authentication will activate once{" "}
          <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (or{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) are set in{" "}
          <code>.env.local</code> and <code>supabase/migrations/0001_phase1.sql</code>{" "}
          is applied.
        </Alert>
      )}

      {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}
      {successMsg && <Alert variant="success">{successMsg}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <Input
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Aarav Sharma"
            required
            disabled={!supabaseReady || loading}
          />
        )}

        {(mode === "login" || mode === "register" || mode === "forgot") && (
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            disabled={!supabaseReady || loading}
          />
        )}

        {(mode === "login" || mode === "register" || mode === "reset") && (
          <Input
            label="Password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            required
            disabled={!supabaseReady || loading}
          />
        )}

        {(mode === "register" || mode === "reset") && (
          <Input
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            required
            disabled={!supabaseReady || loading}
          />
        )}

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          loading={loading}
          disabled={!supabaseReady}
        >
          {mode === "login"
            ? "Sign in with Email"
            : mode === "register"
            ? "Create Account"
            : mode === "forgot"
            ? "Send Reset Link"
            : "Update Password"}
        </Button>
      </form>

      {(mode === "login" || mode === "register") && (
        <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
          {googleReady ? (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              Continue with Google
            </Button>
          ) : (
            <div className="flex items-center justify-between rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 px-3 py-2.5 text-xs text-[var(--text-secondary)]">
              <span>Google OAuth Login</span>
              <Badge variant="default">Not configured</Badge>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-secondary)]">
        {mode === "login" ? (
          <>
            <Link
              href="/forgot-password"
              className="hover:text-[var(--text-primary)] underline underline-offset-4"
            >
              Forgot password?
            </Link>
            <Link
              href="/register"
              className="font-medium text-[var(--accent-text)] hover:underline underline-offset-4"
            >
              Create an account
            </Link>
          </>
        ) : (
          <Link
            href="/login"
            className="font-medium text-[var(--accent-text)] hover:underline underline-offset-4"
          >
            Back to sign in
          </Link>
        )}
      </div>
    </Card>
  );
}
