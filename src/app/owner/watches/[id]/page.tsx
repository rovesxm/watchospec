import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WatchEditorForm } from "@/components/owner/WatchEditorForm";
import type { Brand, WatchWithRelations } from "@/types/database";

export default async function OwnerEditWatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) notFound();

  const [{ data: watch }, { data: brands }] = await Promise.all([
    supabase
      .from("watches")
      .select(
        "*, brand:brands(*), images:watch_images(*), sources:watch_sources(*), specifications:watch_specifications(*)"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("brands").select("*").order("name", { ascending: true }),
  ]);

  if (!watch) notFound();

  return (
    <WatchEditorForm
      brands={(brands as Brand[]) ?? []}
      existing={watch as unknown as WatchWithRelations}
    />
  );
}
