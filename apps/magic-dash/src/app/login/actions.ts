"use server";

import { getCurrentUserProfile } from "@/lib/user";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/server";

export async function login(formData: FormData) {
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

  if (role === "admin") redirect("/admin");
  if (role === "teacher") redirect("/tools");
  redirect("/admin");
}

export async function signup(formData: FormData) {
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

  if (role === "admin") redirect("/admin");
  if (role === "teacher") redirect("/tools");
  redirect("/admin");
}
