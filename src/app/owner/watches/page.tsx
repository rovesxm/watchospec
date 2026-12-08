import { createServerSupabaseClient } from "@/lib/supabase/server";
import { OwnerWatchesClient } from "@/components/owner/OwnerWatchesClient";

export default async function OwnerWatchesPage() {
  const supabase = await createServerSupabaseClient();
  let watches: Array<{
    id: string;
    name: string;
    slug: string;
    reference_number: string | null;
    price_inr: number | null;
    status: string;
    is_sample: boolean;
    brand: { name: string } | null;
    images?: Array<{ id: string; public_url: string; is_primary: boolean }>;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from("watches")
      .select(
        "id, name, slug, reference_number, price_inr, status, is_sample, brand:brands(name), images:watch_images(id, public_url, is_primary)"
      )
      .order("updated_at", { ascending: false });
    watches = (data as unknown as typeof watches) ?? [];
  }

  return <OwnerWatchesClient watches={watches} />;
}
