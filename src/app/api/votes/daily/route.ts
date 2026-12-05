import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getVotedWatchFromCookie, VOTED_POLL_COOKIE } from "@/lib/auth/voter";
import { getDailyPoll } from "@/lib/data/editorial";
import { getIstDateKey } from "@/lib/domain/editorial";
import { isSupabaseConfigured } from "@/lib/env";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { dailyVoteSchema } from "@/lib/validation/editorial";

export async function GET() {
  const authUser = await getCurrentUserContext();
  const poll = await getDailyPoll(authUser?.userId ?? null);
  return NextResponse.json({ poll });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured yet." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = dailyVoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid watch selection." },
      { status: 400 }
    );
  }

  const authUser = await getCurrentUserContext();
  const pollDate = getIstDateKey();

  const rateKey = authUser
    ? `vote:user:${authUser.userId}`
    : `vote:ip:${request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon"}`;
  const rate = checkRateLimit(rateKey, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a moment." },
      { status: 429 }
    );
  }

  const cookieVoted = await getVotedWatchFromCookie(pollDate);
  if (!authUser && cookieVoted) {
    const latest = await getDailyPoll(null);
    return NextResponse.json(
      { error: "You have already voted in today's Daily Watch Poll.", poll: latest },
      { status: 409 }
    );
  }

  const pollBefore = await getDailyPoll(authUser?.userId ?? null);
  if (!pollBefore) {
    return NextResponse.json(
      { error: "At least two published watches are required for today's poll." },
      { status: 400 }
    );
  }

  const validWatchIds = new Set(pollBefore.options.map((o) => o.watch.id));
  if (!validWatchIds.has(parsed.data.watch_id)) {
    return NextResponse.json(
      { error: "Selected watch is not part of today's poll." },
      { status: 400 }
    );
  }

  if (pollBefore.votedWatchId) {
    return NextResponse.json(
      { error: "You have already voted in today's Daily Watch Poll.", poll: pollBefore },
      { status: 409 }
    );
  }

  const db =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json(
      { error: "Database client unavailable." },
      { status: 503 }
    );
  }

  if (authUser) {
    const { data: existingVote } = await db
      .from("daily_watch_votes")
      .select("id")
      .eq("poll_date", pollDate)
      .eq("user_id", authUser.userId)
      .maybeSingle<{ id: string }>();

    if (existingVote) {
      const latest = await getDailyPoll(authUser.userId);
      return NextResponse.json(
        { error: "You have already voted today.", poll: latest },
        { status: 409 }
      );
    }
  }

  const { error } = await db.from("daily_watch_votes").insert({
    poll_date: pollDate,
    watch_id: parsed.data.watch_id,
    user_id: authUser?.userId ?? null,
  });

  if (error) {
    if (error.code === "23505") {
      const latest = await getDailyPoll(authUser?.userId ?? null);
      return NextResponse.json(
        { error: "You have already voted today.", poll: latest },
        { status: 409 }
      );
    }
    if (error.code === "23502" || error.code === "42501") {
      return NextResponse.json(
        {
          error: "Please sign in with your account to cast today's Daily Watch Vote.",
          requiresAuth: true,
        },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: error.message ?? "Unable to record your vote." },
      { status: 500 }
    );
  }

  revalidatePath("/");
  revalidatePath("/owner");

  const updatedPoll = await getDailyPoll(authUser?.userId ?? null);
  const response = NextResponse.json(
    { voted: true, poll: updatedPoll },
    { status: 201 }
  );

  response.cookies.set(
    VOTED_POLL_COOKIE,
    `${pollDate}:${parsed.data.watch_id}`,
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 2,
    }
  );

  return response;
}
