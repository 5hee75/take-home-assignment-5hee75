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

  const { role, profile } = await getCurrentUserProfile(supabase, user.id);

  if (!role || !profile) {
    return NextResponse.json(
      { error: "Teacher or admin access required" },
      { status: 403 },
    );
  }

  if (role === "admin") {
    const { data: tools, error: toolsError } = await supabase
      .from("tools")
      .select("id, name, description, created_at, updated_at")
      .order("name");

    if (toolsError) {
      return NextResponse.json({ error: toolsError.message }, { status: 500 });
    }

    return NextResponse.json({
      tools: (tools ?? []).map((t) => ({ ...t, teacher_tools: null })),
      teacherName: "All Teachers",
      organizationName: profile.organizationName,
      teacherActive: true,
    });
  }

  // Teacher: return tools filtered by teacher_id and disabled flag
  const { data: tools, error: toolsError } = await supabase
    .from("tools")
    .select(
      "id, name, description, created_at, updated_at, teacher_tools!inner ( disabled, teacher_id )",
    )
    .eq("teacher_tools.teacher_id", profile.id)
    .or("disabled.is.null,disabled.eq.false", {
      foreignTable: "teacher_tools",
    });

  if (toolsError) {
    return NextResponse.json({ error: toolsError.message }, { status: 500 });
  }

  return NextResponse.json({
    tools: tools ?? [],
    teacherName: profile.name,
    organizationName: profile.organizationName,
    teacherActive: profile.active ?? true,
  });
}
