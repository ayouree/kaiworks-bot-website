import {redirect} from "next/navigation";
import type {ReactNode} from "react";
import {auth} from "@/auth";
import {AppShell} from "@/components/app-shell";

export default async function DashboardLayout({children}: {children: ReactNode}) {
  const session = await auth();

  if (!session?.user) redirect("/login");

  return (
    <AppShell user={{name: session.user.name ?? "User", image: session.user.image}}>
      {children}
    </AppShell>
  );
}
