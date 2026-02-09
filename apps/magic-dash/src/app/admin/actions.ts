"use server";

import { getCurrentUserProfile } from "@/lib/user";
import { createClient } from "@/utils/server";

export type SetTeacherGradesResult =
  | { success: true }
  | { error: string };

export async function setTeacherGrades(
  teacherId: string,
  gradeCodes: string[],
): Promise<SetTeacherGradesResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return { error: userError.message };
  }

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { role, profile } = await getCurrentUserProfile(supabase, user.id);

  if (role !== "admin" || !profile) {
    return { error: "Admin access required" };
  }

  const { data: teacher, error: teacherError } = await supabase
    .from("teachers")
    .select("organization_id")
    .eq("id", teacherId)
    .single();

  if (teacherError || !teacher) {
    return { error: "Teacher not found or access denied" };
  }

  if (teacher.organization_id !== profile.organizationId) {
    return { error: "Teacher not found or access denied" };
  }

  const { error: rpcError } = await supabase.rpc("set_teacher_grades", {
    p_teacher_id: teacherId,
    p_grade_codes: gradeCodes,
  });

  if (rpcError) {
    return { error: rpcError.message };
  }

  return { success: true };
}
