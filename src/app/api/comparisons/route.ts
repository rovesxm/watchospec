import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { saveComparisonSchema } from "@/lib/validation/specoscore";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Connect Supabase to save comparisons." },
      { status: 503 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Auth unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const rate = checkRateLimit(`save-cmp:${user.id}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many save requests. Please slow down." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = saveComparisonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid comparison data." },
      { status: 400 }
    );
  }

  const shareSlug = `cmp-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const { data, error } = await supabase
    .from("saved_comparisons")
    .insert({
      user_id: user.id,
      title: parsed.data.title || null,
      share_slug: shareSlug,
      watch_ids: parsed.data.watch_ids,
      is_trending: false,
      is_sample: false,
    })
    .select("id, share_slug")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ saved: data }, { status: 201 });
}
