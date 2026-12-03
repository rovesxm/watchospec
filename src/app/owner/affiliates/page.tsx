import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/data/site-settings";
import { OwnerAffiliatesClient } from "@/components/owner/OwnerAffiliatesClient";

export default async function OwnerAffiliatesPage() {
  const [{ settings }, supabase] = await Promise.all([
    getSiteSettings(),
    createServerSupabaseClient(),
  ]);

  let products: Parameters<typeof OwnerAffiliatesClient>[0]["products"] = [];
  let watches: Parameters<typeof OwnerAffiliatesClient>[0]["watches"] = [];

  if (supabase) {
    const [{ data: prodRows }, { data: watchRows }] = await Promise.all([
      supabase
        .from("affiliate_products")
        .select("*, watch:watches(id, name, brand:brands(name))")
        .order("updated_at", { ascending: false }),
      supabase
        .from("watches")
        .select("id, name, brand:brands(name)")
        .order("name", { ascending: true }),
    ]);

    products = (prodRows as unknown as typeof products) ?? [];
    watches = (watchRows ?? []).map((row) => {
      const r = row as unknown as {
        id: string;
        name: string;
        brand: { name: string } | null;
      };
      return {
        id: r.id,
        name: r.name,
        brandName: r.brand?.name ?? "Unknown",
      };
    });
  }

  return (
    <OwnerAffiliatesClient
      products={products}
      watches={watches}
      defaultAmazonTag={settings.amazon_affiliate_tag ?? ""}
      defaultFlipkartTag={settings.flipkart_affiliate_tag ?? ""}
    />
  );
}
