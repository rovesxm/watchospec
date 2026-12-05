import { cookies } from "next/headers";
import {
  getOwnerEmail,
  isSupabaseConfigured,
} from "@/lib/env";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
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

interface VerifiedAuthUser {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
  created_at?: string;
}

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

/**
 * Resolves a verified Supabase Auth user's profile, using a server-verified
 * fallback when public.profiles cannot be read (e.g. missing SQL GRANTs or
 * pre-trigger signup) while never overriding an explicit database profile row.
 */
export function resolveProfileWithFallback(params: {
  user: VerifiedAuthUser;
  dbProfile: Profile | null;
  dbError: { code?: string; message?: string } | null;
  ownerEmail: string;
}): Profile {
  if (params.dbProfile && !params.dbError) {
    return params.dbProfile;
  }

  const normalizedEmail = (params.user.email ?? "").trim().toLowerCase();
  const normalizedOwner = params.ownerEmail.trim().toLowerCase();
  const metadataName =
    typeof params.user.user_metadata?.full_name === "string"
      ? params.user.user_metadata.full_name
      : typeof params.user.user_metadata?.name === "string"
        ? params.user.user_metadata.name
        : null;
  const now = params.user.created_at ?? new Date().toISOString();

  return {
    id: params.user.id,
    email: normalizedEmail,
    full_name: metadataName,
    avatar_url:
      typeof params.user.user_metadata?.avatar_url === "string"
        ? params.user.user_metadata.avatar_url
        : null,
    role: normalizedEmail === normalizedOwner ? "owner" : "user",
    is_suspended: false,
    created_at: now,
    updated_at: now,
  };
}

async function fetchResolvedUserProfile(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>,
  user: VerifiedAuthUser
): Promise<Profile> {
  const admin = createAdminSupabaseClient();
  const reader = admin ?? supabase;
  const normalizedEmail = (user.email ?? "").trim().toLowerCase();

  const { data: byIdProfile, error: byIdError } = await reader
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  if (!byIdError && byIdProfile) {
    return byIdProfile;
  }

  if (!byIdError && normalizedEmail) {
    const { data: byEmailProfile, error: byEmailError } = await reader
      .from("profiles")
      .select("*")
      .eq("email", normalizedEmail)
      .maybeSingle<Profile>();

    if (!byEmailError && byEmailProfile) {
      return byEmailProfile;
    }

    return resolveProfileWithFallback({
      user,
      dbProfile: null,
      dbError: byEmailError,
      ownerEmail: getOwnerEmail(),
    });
  }

  return resolveProfileWithFallback({
    user,
    dbProfile: null,
    dbError: byIdError,
    ownerEmail: getOwnerEmail(),
  });
}

export async function getCurrentUserContext(): Promise<AuthContext | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const cookieStore = await cookies();
    const hasSessionCookie = cookieStore
      .getAll()
      .some((c) => c.name.startsWith("sb-"));
    if (!hasSessionCookie) return null;
  } catch {
    // Non-request context fallback
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) return null;

  const profile = await fetchResolvedUserProfile(supabase, user);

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

  const profile = await fetchResolvedUserProfile(supabase, user);

  return evaluateOwnerAccess({
    supabaseConfigured: true,
    user,
    profile,
    ownerEmail: getOwnerEmail(),
  });
}
