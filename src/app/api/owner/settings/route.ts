import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { siteSettingsSchema } from "@/lib/validation/settings";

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

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase client unavailable." },
      { status: 503 }
    );
  }

  const { error } = await supabase
    .from("site_settings")
    .update({
      contact_gmail: parsed.data.contact_gmail,
      footer_tagline: parsed.data.footer_tagline,
      social_links: parsed.data.social_links,
      festival_banner_enabled: parsed.data.festival_banner_enabled,
      festival_banner_headline: parsed.data.festival_banner_headline,
      festival_banner_subtext: parsed.data.festival_banner_subtext,
      festival_banner_image_url: parsed.data.festival_banner_image_url,
      festival_banner_link: parsed.data.festival_banner_link,
      festival_banner_overlay_opacity:
        parsed.data.festival_banner_overlay_opacity,
      festival_accent_color: parsed.data.festival_accent_color,
      amazon_affiliate_tag: parsed.data.amazon_affiliate_tag,
      flipkart_affiliate_tag: parsed.data.flipkart_affiliate_tag,
      pro_mode_price_inr: parsed.data.pro_mode_price_inr,
    })
    .eq("id", 1);

  if (error) {
    return NextResponse.json(
      { error: "Failed to save site settings." },
      { status: 500 }
    );
  }

  return NextResponse.json({ saved: true });
}
