import { createServerSupabaseClient } from "@/lib/supabase/server";
import { OwnerBrandsClient } from "@/components/owner/OwnerBrandsClient";
import type { Brand } from "@/types/database";

export default async function OwnerBrandsPage() {
  const supabase = await createServerSupabaseClient();
  let brands: Brand[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("brands")
      .select("*")
      .order("name", { ascending: true });
    brands = (data as Brand[]) ?? [];
  }

  return <OwnerBrandsClient brands={brands} />;
}
