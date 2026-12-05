import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { watchReviewSchema } from "@/lib/validation/editorial";

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const authUser = await getCurrentUserContext();
  if (!authUser) {
    return NextResponse.json(
      { error: "Please sign in to post a watch review." },
      { status: 401 }
    );
  }

  if (authUser.profile.is_suspended) {
    return NextResponse.json(
      { error: "Your account is restricted from posting reviews." },
      { status: 403 }
    );
  }

  const rate = checkRateLimit(`review:${authUser.userId}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many review requests. Please wait a minute." },
      { status: 429 }
    );
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = watchReviewSchema.safeParse({
    ...rawBody,
    body: rawBody?.body ?? rawBody?.comment,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review input." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication client unavailable." },
      { status: 503 }
    );
  }

  const { data: existing } = await supabase
    .from("watch_reviews")
    .select("id")
    .eq("watch_id", parsed.data.watch_id)
    .eq("user_id", authUser.userId)
    .maybeSingle<{ id: string }>();

  const result = existing
    ? await supabase
        .from("watch_reviews")
        .update({
          rating: parsed.data.rating,
          title: parsed.data.title,
          body: parsed.data.body,
        })
        .eq("id", existing.id)
        .select("*")
        .single()
    : await supabase
        .from("watch_reviews")
        .insert({
          watch_id: parsed.data.watch_id,
          user_id: authUser.userId,
          rating: parsed.data.rating,
          title: parsed.data.title,
          body: parsed.data.body,
        })
        .select("*")
        .single();

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? "Unable to save review." },
      { status: 500 }
    );
  }

  revalidatePath("/reviews");
  revalidatePath("/watches", "layout");
  revalidatePath("/owner/editorial");

  return NextResponse.json({ review: result.data }, { status: 201 });
}
