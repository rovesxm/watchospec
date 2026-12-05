import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import {
  getSiteSettings,
  writeLocalSettingsFile,
} from "@/lib/data/site-settings";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { safeRevalidateTag } from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { siteSettingsSchema } from "@/lib/validation/settings";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/types/database";

export async function PATCH(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid site settings." },
      { status: 400 }
    );
  }

  const { settings: existingSettings } = await getSiteSettings();
  const studio = parsed.data.theme_studio;

  // Keep legacy Phase 1-4 flat fields synchronized with Theme Studio banner controls
  const syncedHeadline =
    studio.banner_title.trim() || parsed.data.festival_banner_headline;
  const syncedSubtext =
    studio.banner_subtitle.trim() || parsed.data.festival_banner_subtext;
  const syncedImageUrl =
    studio.hero_banner_url.trim() || parsed.data.festival_banner_image_url;
  const syncedLink =
    studio.banner_cta_link.trim() || parsed.data.festival_banner_link;
  const syncedOverlay =
    typeof studio.overlay_opacity === "number"
      ? studio.overlay_opacity
      : parsed.data.festival_banner_overlay_opacity;
  const syncedAccent =
    studio.accent_primary || parsed.data.festival_accent_color;

  const phase1Payload = {
    id: 1,
    contact_gmail: parsed.data.contact_gmail,
    footer_tagline: parsed.data.footer_tagline,
    social_links: parsed.data.social_links,
    festival_banner_enabled: parsed.data.festival_banner_enabled,
    festival_banner_headline: syncedHeadline,
    festival_banner_image_url: syncedImageUrl,
    festival_banner_link: syncedLink,
    festival_accent_color: syncedAccent,
  };

  const fullPayload = {
    ...phase1Payload,
    festival_banner_subtext: syncedSubtext,
    festival_banner_overlay_opacity: syncedOverlay,
    amazon_affiliate_tag: parsed.data.amazon_affiliate_tag,
    flipkart_affiliate_tag: parsed.data.flipkart_affiliate_tag,
    pro_mode_price_inr: parsed.data.pro_mode_price_inr,
    pro_guide_settings: {
      ...existingSettings.pro_guide_settings,
      pro_mode_free_preview: parsed.data.pro_mode_free_preview,
    },
    theme_studio: studio,
    updated_at: new Date().toISOString(),
  };

  const mergedFullSettings: SiteSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...existingSettings,
    ...fullPayload,
    theme_studio: studio,
  };

  // Always write local JSON backup so localhost stays permanently synced
  writeLocalSettingsFile(mergedFullSettings);

  const db =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());

  if (!db) {
    safeRevalidateTag("site-settings");
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/watches");
    revalidatePath("/compare");
    revalidatePath("/brands");
    revalidatePath("/marketplace");
    revalidatePath("/deals");
    revalidatePath("/owner");
    revalidatePath("/owner/settings");

    return NextResponse.json({
      saved: true,
      settings: mergedFullSettings,
      warning:
        "Saved to local WatchoSpec settings storage (Supabase offline fallback).",
    });
  }

  let { data, error } = await db
    .from("site_settings")
    .upsert(fullPayload, { onConflict: "id" })
    .select("*")
    .maybeSingle();

  let warning: string | null = null;

  // Graceful fallback if 0011_visual_theme_studio.sql (theme_studio column) hasn't been run yet
  if (error?.code === "PGRST204") {
    const legacyCompatiblePayload = {
      ...phase1Payload,
      festival_banner_subtext: syncedSubtext,
      festival_banner_overlay_opacity: syncedOverlay,
      amazon_affiliate_tag: parsed.data.amazon_affiliate_tag,
      flipkart_affiliate_tag: parsed.data.flipkart_affiliate_tag,
      pro_mode_price_inr: parsed.data.pro_mode_price_inr,
    };

    let retry = await db
      .from("site_settings")
      .upsert(legacyCompatiblePayload, { onConflict: "id" })
      .select("*")
      .maybeSingle();

    if (retry.error?.code === "PGRST204") {
      retry = await db
        .from("site_settings")
        .upsert(phase1Payload, { onConflict: "id" })
        .select("*")
        .maybeSingle();
    }

    data = retry.data;
    error = retry.error;
    if (!error) {
      warning =
        "Banner & branding saved cleanly (theme & typography persisted locally). Run migration 0011_visual_theme_studio.sql in Supabase SQL Editor to sync all fonts & colors in Postgres for Vercel deployments.";
    }
  }

  if (error) {
    return NextResponse.json({
      saved: true,
      settings: mergedFullSettings,
      warning: `Saved locally; Supabase reported: ${error.message}`,
    });
  }

  safeRevalidateTag("site-settings");
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/watches");
  revalidatePath("/compare");
  revalidatePath("/brands");
  revalidatePath("/marketplace");
  revalidatePath("/deals");
  revalidatePath("/owner");
  revalidatePath("/owner/settings");

  return NextResponse.json({
    saved: true,
    settings: data
      ? { ...mergedFullSettings, ...(data as Partial<SiteSettings>), theme_studio: studio }
      : mergedFullSettings,
    warning,
  });
}
