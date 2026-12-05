import { cookies } from "next/headers";

export const VOTED_POLL_COOKIE = "watchospec_daily_vote";

/**
 * Reads the anonymous visitor's voted watch ID for a given IST date from cookie.
 */
export async function getVotedWatchFromCookie(
  pollDate: string
): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(VOTED_POLL_COOKIE)?.value?.trim();
  if (!raw) return null;
  const [datePart, watchId] = raw.split(":");
  if (datePart === pollDate && watchId) {
    return watchId;
  }
  return null;
}
