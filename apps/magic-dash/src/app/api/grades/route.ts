import { getCurrentUserProfile } from "@/lib/user";
import { createClient } from "@/utils/server";
import { NextResponse } from "next/server";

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

  const { role } = await getCurrentUserProfile(supabase, user.id);

  if (!role) {
    return NextResponse.json(
      { error: "Teacher or admin access required" },
      { status: 403 },
    );
  }

  const { data: grades, error: gradesError } = await supabase
    .from("grades")
    .select("id, code, display_name, sort_order")
    .order("sort_order", { ascending: true });

  if (gradesError) {
    return NextResponse.json({ error: gradesError.message }, { status: 500 });
  }

  return NextResponse.json({ grades: grades ?? [] });
}
