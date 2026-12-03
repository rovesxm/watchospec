import { getOwnerEmail, isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export interface AuthContext {
  userId: string;
  email: string;
  profile: Profile;
}

export type OwnerVerificationResult =
  | { ok: true; context: AuthContext }
  | { ok: false; status: 401 | 403; reason: string };

/**
 * Pure owner verification logic so authorization rules can be tested cleanly.
 */
export function evaluateOwnerAccess(params: {
  supabaseConfigured: boolean;
  user: { id: string; email?: string | null } | null;
  profile: Profile | null;
  ownerEmail: string;
}): OwnerVerificationResult {
  if (!params.supabaseConfigured) {
    return {
      ok: false,
      status: 401,
      reason: "Authentication service is not configured.",
    };
  }

  if (!params.user || !params.user.email) {
    return { ok: false, status: 401, reason: "Authentication required." };
  }

  if (
    params.user.email.trim().toLowerCase() !==
    params.ownerEmail.trim().toLowerCase()
  ) {
    return { ok: false, status: 403, reason: "Owner email mismatch." };
  }

  if (!params.profile || params.profile.role !== "owner") {
    return { ok: false, status: 403, reason: "Owner role required." };
  }

  if (params.profile.is_suspended) {
    return { ok: false, status: 403, reason: "Account suspended." };
  }

  return {
    ok: true,
    context: {
      userId: params.user.id,
      email: params.user.email.trim().toLowerCase(),
      profile: params.profile,
    },
  };
}

export async function getCurrentUserContext(): Promise<AuthContext | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  if (!profile) return null;

  return {
    userId: user.id,
    email: user.email.trim().toLowerCase(),
    profile,
  };
}

export async function verifyOwnerServerSide(): Promise<OwnerVerificationResult> {
  const configured = isSupabaseConfigured();
  if (!configured) {
    return evaluateOwnerAccess({
      supabaseConfigured: false,
      user: null,
      profile: null,
      ownerEmail: getOwnerEmail(),
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      status: 401,
      reason: "Supabase server client unavailable.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, status: 401, reason: "Authentication required." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  return evaluateOwnerAccess({
    supabaseConfigured: true,
    user,
    profile: profile ?? null,
    ownerEmail: getOwnerEmail(),
  });
}
