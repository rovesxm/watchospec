import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WatchEditorForm } from "@/components/owner/WatchEditorForm";
import type { Brand } from "@/types/database";

export default async function OwnerNewWatchPage() {
  const supabase = await createServerSupabaseClient();
  let brands: Brand[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("brands")
      .select("*")
      .order("name", { ascending: true });
    brands = (data as Brand[]) ?? [];
  }

  return <WatchEditorForm brands={brands} />;
}
