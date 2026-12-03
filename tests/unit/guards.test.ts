import { describe, expect, it } from "vitest";
import { evaluateOwnerAccess } from "@/lib/auth/guards";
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
