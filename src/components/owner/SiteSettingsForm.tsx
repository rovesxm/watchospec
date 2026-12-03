"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, Input } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { evaluateAccentContrast } from "@/lib/domain/contrast";
import type { SiteSettings } from "@/types/database";

export function SiteSettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [contactGmail, setContactGmail] = React.useState(initial.contact_gmail);
  const [footerTagline, setFooterTagline] = React.useState(
    initial.footer_tagline
  );
  const [instagram, setInstagram] = React.useState(
    initial.social_links?.instagram ?? ""
  );
  const [youtube, setYoutube] = React.useState(
    initial.social_links?.youtube ?? ""
  );
  const [xUrl, setXUrl] = React.useState(initial.social_links?.x ?? "");
  const [festivalEnabled, setFestivalEnabled] = React.useState(
    initial.festival_banner_enabled
  );
  const [festivalHeadline, setFestivalHeadline] = React.useState(
    initial.festival_banner_headline ?? ""
  );
  const [festivalLink, setFestivalLink] = React.useState(
    initial.festival_banner_link ?? ""
  );
  const [accentHex, setAccentHex] = React.useState(
    initial.festival_accent_color ?? "#A8864A"
  );
  const [proModePrice, setProModePrice] = React.useState(
    String(initial.pro_mode_price_inr ?? 49)
  );
  const [saving, setSaving] = React.useState(false);

  const contrastCheck = evaluateAccentContrast(accentHex);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/owner/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact_gmail: contactGmail,
          footer_tagline: footerTagline,
          social_links: { instagram, youtube, x: xUrl },
          festival_banner_enabled: festivalEnabled,
          festival_banner_headline: festivalHeadline,
          festival_banner_link: festivalLink,
          festival_accent_color: accentHex,
          pro_mode_price_inr: proModePrice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to update settings.", "danger");
        return;
      }
      pushToast("Site settings saved.", "success");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <Card variant="surface" className="p-6 space-y-4">
        <h2 className="font-editorial text-xl text-[var(--text-primary)]">
          Contact &amp; Footer
        </h2>
        <Input
          label="Owner Contact Gmail (shown in Footer & Contact page)"
          type="email"
          value={contactGmail}
          onChange={(e) => setContactGmail(e.target.value)}
          required
        />
        <Input
          label="Footer Tagline"
          value={footerTagline}
          onChange={(e) => setFooterTagline(e.target.value)}
          required
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Instagram URL"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="https://instagram.com/..."
          />
          <Input
            label="YouTube URL"
            value={youtube}
            onChange={(e) => setYoutube(e.target.value)}
            placeholder="https://youtube.com/..."
          />
          <Input
            label="X (Twitter) URL"
            value={xUrl}
            onChange={(e) => setXUrl(e.target.value)}
            placeholder="https://x.com/..."
          />
        </div>
      </Card>

      <Card variant="surface" className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Festival Banner &amp; Accent Override
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Single manual on/off toggle with WCAG AA contrast validation.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={festivalEnabled}
              onChange={(e) => setFestivalEnabled(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-deep)]"
            />
            Enabled
          </label>
        </div>

        <Input
          label="Banner Headline"
          value={festivalHeadline}
          onChange={(e) => setFestivalHeadline(e.target.value)}
          placeholder="Diwali Watch Guide 2026"
        />
        <Input
          label="Banner Link (optional)"
          value={festivalLink}
          onChange={(e) => setFestivalLink(e.target.value)}
          placeholder="https://watchospec.in/deals"
        />
        <Input
          label="Accent Color Hex"
          value={accentHex}
          onChange={(e) => setAccentHex(e.target.value)}
          placeholder="#A8864A"
        />

        {contrastCheck.valid ? (
          <Alert variant={contrastCheck.passesUiAA ? "success" : "danger"}>
            Light surface contrast: {contrastCheck.lightRatio}:1 · Dark surface
            contrast: {contrastCheck.darkRatio}:1{" "}
            {contrastCheck.passesUiAA
              ? "(Passes AA UI contrast)"
              : "(Fails AA 3.0:1 minimum — please choose another hex)"}
          </Alert>
        ) : (
          <Alert variant="danger">{contrastCheck.reason}</Alert>
        )}
      </Card>

      <Card variant="surface" className="p-6 space-y-4">
        <h2 className="font-editorial text-xl text-[var(--text-primary)]">
          Pro Mode Pricing
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          One-time unlock fee for Pro Mode in INR (default ₹49).
        </p>
        <Input
          label="Pro Mode Price (₹ INR, one-time)"
          type="number"
          min={0}
          value={proModePrice}
          onChange={(e) => setProModePrice(e.target.value)}
          required
        />
      </Card>

      <Button type="submit" variant="primary" loading={saving}>
        Save Site Settings
      </Button>
    </form>
  );
}
