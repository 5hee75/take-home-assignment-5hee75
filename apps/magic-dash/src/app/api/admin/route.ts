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

  if (role !== "admin" || !profile) {
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  }

  const { data: teachers, error: teachersError } = await supabase
    .from("teachers")
    .select("id, name, active, organization_id")
    .eq("organization_id", profile.organizationId)
    .order("name");

  if (teachersError) {
    return NextResponse.json({ error: teachersError.message }, { status: 500 });
  }

  return NextResponse.json({
    admin: {
      id: profile.id,
      name: profile.name,
      organization_id: profile.organizationId,
      organizations: { id: profile.organizationId, name: profile.organizationName },
    },
    teachers: teachers ?? [],
    organizationName: profile.organizationName,
  });
}
