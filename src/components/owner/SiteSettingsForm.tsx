"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, Input } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { FestivalBanner } from "@/components/home/FestivalBanner";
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
  const [festivalSubtext, setFestivalSubtext] = React.useState(
    initial.festival_banner_subtext ?? ""
  );
  const [festivalImageUrl, setFestivalImageUrl] = React.useState(
    initial.festival_banner_image_url ?? ""
  );
  const [festivalLink, setFestivalLink] = React.useState(
    initial.festival_banner_link ?? ""
  );
  const [overlayOpacity, setOverlayOpacity] = React.useState(
    initial.festival_banner_overlay_opacity ?? 65
  );
  const [accentHex, setAccentHex] = React.useState(
    initial.festival_accent_color ?? "#A8864A"
  );
  const [amazonTag, setAmazonTag] = React.useState(
    initial.amazon_affiliate_tag ?? ""
  );
  const [flipkartTag, setFlipkartTag] = React.useState(
    initial.flipkart_affiliate_tag ?? ""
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
          festival_banner_subtext: festivalSubtext,
          festival_banner_image_url: festivalImageUrl,
          festival_banner_link: festivalLink,
          festival_banner_overlay_opacity: overlayOpacity,
          festival_accent_color: accentHex,
          amazon_affiliate_tag: amazonTag,
          flipkart_affiliate_tag: flipkartTag,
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

  const previewSettings: SiteSettings = {
    ...initial,
    festival_banner_enabled: true,
    festival_banner_headline:
      festivalHeadline || "Independence Day Horology Edit",
    festival_banner_subtext: festivalSubtext,
    festival_banner_image_url: festivalImageUrl,
    festival_banner_link: festivalLink || "/deals",
    festival_banner_overlay_opacity: overlayOpacity,
    festival_accent_color: accentHex,
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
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
        <h2 className="font-editorial text-xl text-[var(--text-primary)]">
          Default Affiliate Tags
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Applied automatically when adding or replacing Amazon India or
          Flipkart product URLs.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Amazon India Associate Tag (?tag=)"
            value={amazonTag}
            onChange={(e) => setAmazonTag(e.target.value)}
            placeholder="watchospec-21"
          />
          <Input
            label="Flipkart Affiliate ID (?affid=)"
            value={flipkartTag}
            onChange={(e) => setFlipkartTag(e.target.value)}
            placeholder="watchospec"
          />
        </div>
      </Card>

      <Card variant="surface" className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Festival &amp; Sale Banner (Wallpaper + Overlay)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Single manual toggle with custom background wallpaper, dark scrim
              overlay, and WCAG AA contrast validation.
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Banner Headline"
            value={festivalHeadline}
            onChange={(e) => setFestivalHeadline(e.target.value)}
            placeholder="Independence Day Horology Edit"
          />
          <Input
            label="CTA Link"
            value={festivalLink}
            onChange={(e) => setFestivalLink(e.target.value)}
            placeholder="https://watchospec.in/deals"
          />
        </div>

        <Input
          label="Banner Subtext (optional)"
          value={festivalSubtext}
          onChange={(e) => setFestivalSubtext(e.target.value)}
          placeholder="Verified INR prices and retailer deals across traditional watchmakers."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Background Wallpaper URL (or /images/festival-wallpaper.svg)"
            value={festivalImageUrl}
            onChange={(e) => setFestivalImageUrl(e.target.value)}
            placeholder="/images/festival-wallpaper.svg"
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-primary)]">
              Dark Overlay Opacity ({overlayOpacity}%)
            </label>
            <input
              type="range"
              min={0}
              max={90}
              value={overlayOpacity}
              onChange={(e) => setOverlayOpacity(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--brand-deep)]"
            />
          </div>
        </div>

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

        <div className="space-y-2 pt-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Banner Wallpaper &amp; Overlay Preview
          </p>
          <div className="overflow-hidden rounded-[6px] border border-[var(--border-hairline)]">
            <FestivalBanner settings={previewSettings} />
          </div>
        </div>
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
