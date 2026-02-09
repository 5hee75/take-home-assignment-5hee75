import { getCurrentUserProfile, type UserProfile } from "@/lib/user";
import { createClient } from "@/utils/server";
import { NextResponse } from "next/server";

export type CurrentUserResponse = {
  user: { id: string; email?: string };
  role: "admin" | "teacher" | null;
  profile: UserProfile | null;
};

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { role, profile } = await getCurrentUserProfile(supabase, user.id);

  return NextResponse.json({
    user: { id: user.id, email: user.email },
    role,
    profile,
  } satisfies CurrentUserResponse);
}
