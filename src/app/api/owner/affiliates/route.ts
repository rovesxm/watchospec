import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { affiliateProductSchema } from "@/lib/validation/affiliates";
import {
  applyAffiliateTag,
  resolveOutboundAffiliateUrl,
} from "@/lib/domain/affiliates";
import { getSiteSettings } from "@/lib/data/site-settings";

export async function GET() {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("affiliate_products")
    .select("*, watch:watches(id, name, slug, brand:brands(name))")
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ products: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = affiliateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid affiliate payload." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  // Enforce no duplicate (watch_id, retailer)
  const { data: existingDup } = await supabase
    .from("affiliate_products")
    .select("id")
    .eq("watch_id", parsed.data.watch_id)
    .eq("retailer", parsed.data.retailer)
    .maybeSingle();

  if (existingDup) {
    return NextResponse.json(
      {
        error:
          "An affiliate link for this watch and retailer already exists. Edit the existing entry instead of duplicating.",
      },
      { status: 409 }
    );
  }

  const { settings } = await getSiteSettings();
  const defaultTag =
    parsed.data.retailer === "amazon_in"
      ? settings.amazon_affiliate_tag
      : parsed.data.retailer === "flipkart"
      ? settings.flipkart_affiliate_tag
      : null;

  const effectiveTag = parsed.data.affiliate_tag_applied ?? defaultTag ?? null;
  const directTaggedUrl = parsed.data.direct_product_url
    ? applyAffiliateTag(
        parsed.data.direct_product_url,
        parsed.data.retailer,
        effectiveTag
      )
    : null;
  const fallbackBaseUrl =
    parsed.data.affiliate_url || parsed.data.direct_product_url || "";
  const taggedFallbackUrl = resolveOutboundAffiliateUrl({
    direct_product_url: null,
    affiliate_url: fallbackBaseUrl,
    retailer: parsed.data.retailer,
    affiliate_tag_applied: effectiveTag,
  }).url;

  const { data, error } = await supabase
    .from("affiliate_products")
    .insert({
      watch_id: parsed.data.watch_id,
      retailer: parsed.data.retailer,
      product_title: parsed.data.product_title,
      direct_product_url: directTaggedUrl,
      affiliate_url: taggedFallbackUrl,
      affiliate_tag_applied: effectiveTag,
      price_inr: parsed.data.price_inr,
      original_price_inr: parsed.data.original_price_inr,
      price_as_of: parsed.data.price_as_of,
      availability: parsed.data.availability,
      is_deal: parsed.data.is_deal,
      is_featured: parsed.data.is_featured,
      is_sample: false,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ product: data }, { status: 201 });
}
