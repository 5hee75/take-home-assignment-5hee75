import { getCurrentUserProfile } from "@/lib/user";
import { createClient } from "@/utils/server";
import { NextRequest, NextResponse } from "next/server";

function parseGradeCodes(request: NextRequest): string[] {
  const gradesParam = request.nextUrl.searchParams.get("grades");
  if (!gradesParam || !gradesParam.trim()) return [];
  return gradesParam
    .split(",")
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
}

const TOOLS_SELECT =
  "id, name, description, created_at, updated_at, tool_grades ( grade_id, grades ( code ) )";

export async function GET(request: NextRequest) {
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

  const gradeCodes = parseGradeCodes(request);
  const filterByGrades = gradeCodes.length > 0;

  if (role === "admin") {
    let query = supabase
      .from("tools")
      .select(
        filterByGrades
          ? `id, name, description, created_at, updated_at, tool_grades!inner ( grade_id, grades!inner ( code ) )`
          : TOOLS_SELECT,
      )
      .order("name");
    if (filterByGrades) {
      query = query.in("tool_grades.grades.code", gradeCodes);
    }
    const { data: tools, error: toolsError } = await query;

    if (toolsError) {
      return NextResponse.json({ error: toolsError.message }, { status: 500 });
    }

    return NextResponse.json({
      tools: (tools ?? []).map((t) => ({ ...t, teacher_tools: null })),
      teacherName: "All Teachers",
      organizationName: profile.organizationName,
      teacherActive: true,
      canEditGrades: true,
    });
  }

  // Teacher: filter by teacher_id and disabled flag; optionally by grade codes (single query via !inner + foreignTable)
  const teacherSelect = filterByGrades
    ? `id, name, description, created_at, updated_at, teacher_tools!inner ( disabled, teacher_id ), tool_grades!inner ( grade_id, grades!inner ( code ) )`
    : `id, name, description, created_at, updated_at, teacher_tools!inner ( disabled, teacher_id ), tool_grades ( grade_id, grades ( code ) )`;
  let teacherQuery = supabase
    .from("tools")
    .select(teacherSelect)
    .eq("teacher_tools.teacher_id", profile.id)
    .or("disabled.is.null,disabled.eq.false", {
      foreignTable: "teacher_tools",
    });
  if (filterByGrades) {
    teacherQuery = teacherQuery.in("tool_grades.grades.code", gradeCodes);
  }
  const { data: tools, error: toolsError } = await teacherQuery;

  if (toolsError) {
    return NextResponse.json({ error: toolsError.message }, { status: 500 });
  }

  return NextResponse.json({
    tools: tools ?? [],
    teacherName: profile.name,
    organizationName: profile.organizationName,
    teacherActive: profile.active ?? true,
    canEditGrades: false,
  });
}
