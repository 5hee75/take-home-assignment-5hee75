import { AppHeader } from "@/app/components/AppHeader";
import { UserProvider } from "@/app/contexts/UserContext";
import { request } from "@/lib/request";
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
  const res = await request("api/user");
  const userPayload = res.ok ? await res.json() : null;

  return (
    <html lang="en">
      <body className={inter.className}>
        <UserProvider initialUser={userPayload}>
          <AppHeader />
          {children}
          <Toaster />
        </UserProvider>
      </body>
    </html>
  );
}
