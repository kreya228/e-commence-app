import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { auth } from "@/auth";

export const instant = false;

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return children;
}
