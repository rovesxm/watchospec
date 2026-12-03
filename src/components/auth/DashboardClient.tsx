"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, LogOut, Trash2 } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  Modal,
} from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";

export function DashboardClient({
  profile,
  serviceRoleConfigured,
}: {
  profile: Profile;
  serviceRoleConfigured: boolean;
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [fullName, setFullName] = React.useState(profile.full_name ?? "");
  const [saving, setSaving] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to update profile.", "danger");
        return;
      }
      pushToast("Profile updated.", "success");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Unable to delete account.", "danger");
        return;
      }
      pushToast("Your account has been permanently deleted.", "info");
      router.push("/");
      router.refresh();
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <p className="editorial-kicker">User Dashboard</p>
          <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)]">
            {profile.full_name || profile.email}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={profile.role === "owner" ? "deep" : "default"}>
              Role: {profile.role}
            </Badge>
            <span className="text-xs text-[var(--text-secondary)]">
              {profile.email}
            </span>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={handleSignOut}>
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card variant="surface" className="lg:col-span-7 p-6 space-y-4">
          <h2 className="font-editorial text-xl text-[var(--text-primary)]">
            Profile Details
          </h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input label="Email" value={profile.email} disabled />
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" loading={saving}>
              Save Profile
            </Button>
          </form>
        </Card>

        <Card variant="surface" className="lg:col-span-5 p-6 space-y-4">
          <h2 className="font-editorial text-xl text-[var(--text-primary)]">
            Data &amp; Privacy (DPDP Controls)
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Download a machine-readable JSON export of your account data or
            permanently delete your account.
          </p>

          <div className="space-y-2.5 pt-1">
            <a
              href="/api/account"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-color)]"
            >
              <Download className="h-4 w-4" />
              Export My Data (JSON)
            </a>

            <Button
              variant="danger"
              className="w-full"
              disabled={!serviceRoleConfigured}
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              Delete Account Permanently
            </Button>

            {!serviceRoleConfigured && (
              <Alert variant="warning">
                Account deletion requires <code>SUPABASE_SERVICE_ROLE_KEY</code>{" "}
                to be configured on the server.
              </Alert>
            )}
          </div>
        </Card>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete your WatchoSpec account?"
        description="This permanently removes your profile, favorites, saved comparisons, and session data. This action cannot be undone."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setDeleteOpen(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteAccount}
            loading={deleting}
          >
            Yes, Delete Permanently
          </Button>
        </div>
      </Modal>
    </div>
  );
}
