import { NextResponse } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const authUser = await getCurrentUserContext();
    if (!authUser) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({
      user: {
        email: authUser.email,
        fullName: authUser.profile.full_name,
        role: authUser.profile.role,
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
