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

  if (role !== "admin" || !profile) {
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  }

  const gradeCodes = parseGradeCodes(request);
  const filterByGrades = gradeCodes.length > 0;

  const teachersSelect = filterByGrades
    ? "id, name, active, organization_id, teacher_grades!inner ( grade_id, grades!inner ( code ) )"
    : "id, name, active, organization_id, teacher_grades ( grade_id, grades ( code ) )";
  let query = supabase
    .from("teachers")
    .select(teachersSelect)
    .eq("organization_id", profile.organizationId)
    .order("name");
  if (filterByGrades) {
    query = query.in("teacher_grades.grades.code", gradeCodes);
  }

  const { data: teachersData, error: teachersError } = await query;

  if (teachersError) {
    return NextResponse.json({ error: teachersError.message }, { status: 500 });
  }

  type TeacherGrade = { grade_id: string; grades: { code: string } | null };
  type TeacherRow = {
    id: string;
    name: string;
    active: boolean | null;
    organization_id: string;
    teacher_grades?: TeacherGrade[] | null;
  };
  const raw = (teachersData ?? []) as unknown as TeacherRow[];
  const teachers = raw.map((row) => ({
    id: row.id,
    name: row.name,
    active: row.active,
    organization_id: row.organization_id,
    teacher_grades: row.teacher_grades ?? [],
  }));

  return NextResponse.json({
    admin: {
      id: profile.id,
      name: profile.name,
      organization_id: profile.organizationId,
      organizations: { id: profile.organizationId, name: profile.organizationName },
    },
    teachers,
    organizationName: profile.organizationName,
  });
}
