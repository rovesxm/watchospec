import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { FALLBACK_AFFILIATE_PRODUCTS } from "@/lib/data/affiliates";
import { resolveOutboundAffiliateUrl } from "@/lib/domain/affiliates";
import { appendEnvStoreTag } from "@/lib/store-links";
import type { AffiliateRetailer } from "@/types/database";

/**
 * Safe affiliate click counter & redirect. Looks up stored product URL by ID
 * so no open-redirect to arbitrary user-supplied URLs is possible.
 * Always prefers direct_product_url over fallback affiliate_url search URL.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const referrer = request.headers.get("referer") ?? null;

  const fallbackRedirect = () => {
    const sample = FALLBACK_AFFILIATE_PRODUCTS.find((p) => p.id === id);
    if (!sample) return null;
    const resolved = resolveOutboundAffiliateUrl({
      direct_product_url: sample.direct_product_url,
      affiliate_url: sample.affiliate_url,
      retailer: sample.retailer,
      affiliate_tag_applied: sample.affiliate_tag_applied,
    });
    return NextResponse.redirect(
      appendEnvStoreTag(resolved.url, sample.retailer)
    );
  };

  if (!isSupabaseConfigured()) {
    const res = fallbackRedirect();
    return (
      res ??
      NextResponse.json(
        { error: "Affiliate product not found." },
        { status: 404 }
      )
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database client unavailable." },
      { status: 503 }
    );
  }

  const { data: product, error } = await supabase
    .from("affiliate_products")
    .select("id, retailer, direct_product_url, affiliate_url, affiliate_tag_applied")
    .eq("id", id)
    .maybeSingle<{
      id: string;
      retailer: AffiliateRetailer;
      direct_product_url: string | null;
      affiliate_url: string;
      affiliate_tag_applied: string | null;
    }>();

  if (error) {
    const res = fallbackRedirect();
    if (res) return res;
  }

  if (!product) {
    return NextResponse.json(
      { error: "Affiliate product not found." },
      { status: 404 }
    );
  }

  await supabase.rpc("record_affiliate_click", {
    p_product_id: product.id,
    p_referrer: referrer,
  });

  const resolved = resolveOutboundAffiliateUrl(product);
  return NextResponse.redirect(
    appendEnvStoreTag(resolved.url, product.retailer)
  );
}
