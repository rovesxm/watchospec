import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getUserFavoriteWatchIds } from "@/lib/data/catalogue";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { favoriteSchema } from "@/lib/validation/catalogue";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function GET() {
  const authUser = await getCurrentUserContext();
  if (!authUser) {
    return NextResponse.json({ isSignedIn: false, watchIds: [] });
  }
  const watchIds = await getUserFavoriteWatchIds(authUser.userId);
  return NextResponse.json({ isSignedIn: true, watchIds });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Connect Supabase to save favorites." },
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

  const rate = checkRateLimit(`fav:${user.id}`, 40, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please slow down." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = favoriteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid watch_id." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("favorites")
    .upsert(
      { user_id: user.id, watch_id: parsed.data.watch_id },
      { onConflict: "user_id,watch_id" }
    );

  if (error) {
    return NextResponse.json(
      { error: "Could not save favorite." },
      { status: 500 }
    );
  }

  return NextResponse.json({ favorited: true });
}

export async function DELETE(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Connect Supabase to manage favorites." },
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

  const body = await request.json().catch(() => null);
  const parsed = favoriteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid watch_id." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", user.id)
    .eq("watch_id", parsed.data.watch_id);

  if (error) {
    return NextResponse.json(
      { error: "Could not remove favorite." },
      { status: 500 }
    );
  }

  return NextResponse.json({ favorited: false });
}
