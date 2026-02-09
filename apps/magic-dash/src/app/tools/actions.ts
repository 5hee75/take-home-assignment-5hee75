"use server";

import { getCurrentUserProfile } from "@/lib/user";
import { createClient } from "@/utils/server";

export type SetToolGradesResult =
  | { success: true }
  | { error: string };

export async function setToolGrades(
  toolId: string,
  gradeCodes: string[],
): Promise<SetToolGradesResult> {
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

  const { role } = await getCurrentUserProfile(supabase, user.id);

  if (role !== "admin") {
    return { error: "Admin access required" };
  }

  const { error: rpcError } = await supabase.rpc("set_tool_grades", {
    p_tool_id: toolId,
    p_grade_codes: gradeCodes,
  });

  if (rpcError) {
    return { error: rpcError.message };
  }

  return { success: true };
}
