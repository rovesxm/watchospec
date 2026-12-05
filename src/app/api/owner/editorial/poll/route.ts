import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { getSiteSettings } from "@/lib/data/site-settings";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { dailyPollConfigSchema } from "@/lib/validation/editorial";

export async function PATCH(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = dailyPollConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid Daily Poll setup." },
      { status: 400 }
    );
  }

  const db =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json(
      { error: "Supabase client unavailable." },
      { status: 503 }
    );
  }

  const { settings } = await getSiteSettings();
  const nextProGuideSettings = {
    ...settings.pro_guide_settings,
    daily_poll: {
      question: parsed.data.daily_poll_question,
      watch_a_id: parsed.data.daily_poll_watch_a_id,
      watch_b_id: parsed.data.daily_poll_watch_b_id,
    },
  };

  const { error } = await db
    .from("site_settings")
    .upsert(
      {
        id: 1,
        pro_guide_settings: nextProGuideSettings,
      },
      { onConflict: "id" }
    );

  if (error) {
    return NextResponse.json(
      { error: error.message ?? "Failed to save Daily Watch Poll." },
      { status: 500 }
    );
  }

  revalidatePath("/");
  revalidatePath("/owner/editorial");

  return NextResponse.json({
    saved: true,
    poll: nextProGuideSettings.daily_poll,
  });
}
