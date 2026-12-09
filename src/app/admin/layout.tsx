import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { auth } from "@/auth";
import AdminShell from "@/components/admin/AdminShell";

export const instant = false;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/account");
  return (
    <AdminShell
      name={session.user.name || "Administrator"}
      email={session.user.email || ""}
    >
      {children}
    </AdminShell>
  );
}
