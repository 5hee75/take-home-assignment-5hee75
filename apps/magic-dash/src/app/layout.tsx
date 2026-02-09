import { AppHeader } from "@/app/components/AppHeader";
import type { CurrentUserResponse } from "@/app/api/user/route";
import { UserProvider } from "@/app/contexts/UserContext";
import { request } from "@/lib/request";
import { createClient } from "@/utils/server";
import { Toaster } from "@magic-dash/ui";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MagicDash",
  description: "Organization and school management dashboard",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let userPayload: CurrentUserResponse | null = null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    try {
      const res = await request("api/user");
      userPayload = res.ok ? ((await res.json()) as CurrentUserResponse) : null;
    } catch {
      // e.g. fetch failed — still render with null so login page and app can load
    }
  }

  return (
    <html lang="en">
      <body className={inter.className}>
        <UserProvider initialUser={userPayload}>
          {userPayload ? <AppHeader /> : null}
          {children}
          <Toaster />
        </UserProvider>
      </body>
    </html>
  );
}
