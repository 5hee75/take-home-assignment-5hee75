import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

export type UserProfile = {
  id: string;
  name: string;
  organizationId: string;
  organizationName: string;
  active?: boolean;
};

export type GetCurrentUserProfileResult =
  | { role: "admin"; profile: UserProfile }
  | { role: "teacher"; profile: UserProfile }
  | { role: null; profile: null };

export async function getCurrentUserProfile(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<GetCurrentUserProfileResult> {
  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("id, name, organization_id, organizations ( name )")
    .eq("user_id", userId)
    .maybeSingle();

  if (adminError) {
    throw adminError;
  }

  if (admin) {
    const org = admin.organizations as { name: string } | null;
    return {
      role: "admin",
      profile: {
        id: admin.id,
        name: admin.name,
        organizationId: admin.organization_id,
        organizationName: org?.name ?? "Your Organization",
      },
    };
  }

  const { data: teacher, error: teacherError } = await supabase
    .from("teachers")
    .select("id, name, active, organization_id, organizations ( name )")
    .eq("user_id", userId)
    .maybeSingle();

  if (teacherError) {
    throw teacherError;
  }

  if (teacher) {
    const org = teacher.organizations as { name: string } | null;
    return {
      role: "teacher",
      profile: {
        id: teacher.id,
        name: teacher.name,
        organizationId: teacher.organization_id,
        organizationName: org?.name ?? "Your Organization",
        active: teacher.active ?? true,
      },
    };
  }

  return { role: null, profile: null };
}
