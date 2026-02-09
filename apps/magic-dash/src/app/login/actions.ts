"use server";

import { getCurrentUserProfile } from "@/lib/user";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/server";

export type LoginResult = { redirectTo: string } | { error: true };

function redirectToForRole(role: "admin" | "teacher" | null): string {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/tools";
  return "/admin";
}

export async function login(formData: FormData): Promise<LoginResult> {
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const client = await createClient();
  const { data: authData, error } = await client.auth.signInWithPassword(data);

  if (error) {
    redirect("/error");
  }

  (await cookies()).set("x-authenticated", "true");
  revalidatePath("/", "layout");

  const userId = authData.user?.id;
  if (!userId) {
    redirect("/error");
  }

  const { role } = await getCurrentUserProfile(client, userId);
  return { redirectTo: redirectToForRole(role) };
}

export async function signup(formData: FormData): Promise<LoginResult> {
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const client = await createClient();
  const { data: authData, error } = await client.auth.signUp(data);

  if (error) {
    redirect("/error");
  }

  (await cookies()).set("x-authenticated", "true");
  revalidatePath("/", "layout");

  const userId = authData.user?.id;
  if (!userId) {
    redirect("/error");
  }

  const { role } = await getCurrentUserProfile(client, userId);
  return { redirectTo: redirectToForRole(role) };
}
