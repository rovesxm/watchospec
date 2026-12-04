import { describe, expect, it } from "vitest";
import { evaluateOwnerAccess } from "@/lib/auth/guards";
import { getSupabasePublishableKey, isSupabaseConfigured } from "@/lib/env";
import type { Profile } from "@/types/database";

const baseProfile: Profile = {
  id: "user-1",
  email: "somkhandai09@gmail.com",
  full_name: "Owner",
  avatar_url: null,
  role: "owner",
  is_suspended: false,
  created_at: "2026-12-04T00:00:00Z",
  updated_at: "2026-12-04T00:00:00Z",
};

describe("evaluateOwnerAccess", () => {
  it("rejects when Supabase is not configured", () => {
    const res = evaluateOwnerAccess({
      supabaseConfigured: false,
      user: { id: "user-1", email: "somkhandai09@gmail.com" },
      profile: baseProfile,
      ownerEmail: "somkhandai09@gmail.com",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(401);
  });

  it("rejects unauthenticated requests with 401", () => {
    const res = evaluateOwnerAccess({
      supabaseConfigured: true,
      user: null,
      profile: null,
      ownerEmail: "somkhandai09@gmail.com",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(401);
  });

  it("rejects a regular user even if role was tampered or email mismatches", () => {
    const res = evaluateOwnerAccess({
      supabaseConfigured: true,
      user: { id: "user-2", email: "someone@example.com" },
      profile: { ...baseProfile, id: "user-2", email: "someone@example.com" },
      ownerEmail: "somkhandai09@gmail.com",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(403);
  });

  it("rejects owner email if database profile role is still 'user'", () => {
    const res = evaluateOwnerAccess({
      supabaseConfigured: true,
      user: { id: "user-1", email: "somkhandai09@gmail.com" },
      profile: { ...baseProfile, role: "user" },
      ownerEmail: "somkhandai09@gmail.com",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(403);
  });

  it("rejects suspended owner account", () => {
    const res = evaluateOwnerAccess({
      supabaseConfigured: true,
      user: { id: "user-1", email: "somkhandai09@gmail.com" },
      profile: { ...baseProfile, is_suspended: true },
      ownerEmail: "somkhandai09@gmail.com",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(403);
  });

  it("normalizes and allows verified owner email regardless of case/whitespace", () => {
    const res = evaluateOwnerAccess({
      supabaseConfigured: true,
      user: { id: "user-1", email: "  Somkhandai09@GMAIL.com " },
      profile: baseProfile,
      ownerEmail: "  Somkhandai09@gmail.com  ",
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.context.email).toBe("somkhandai09@gmail.com");
    }
  });
});

describe("Supabase publishable & anon key resolution", () => {
  it("supports both NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_SUPABASE_ANON_KEY", () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevPub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    try {
      process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
      delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key-123";
      expect(getSupabasePublishableKey()).toBe("anon-key-123");
      expect(isSupabaseConfigured()).toBe(true);

      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_abc";
      expect(getSupabasePublishableKey()).toBe("sb_publishable_abc");
      expect(isSupabaseConfigured()).toBe(true);
    } finally {
      if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevPub === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevPub;
      if (prevAnon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
    }
  });
});
