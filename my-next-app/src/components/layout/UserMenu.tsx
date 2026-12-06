"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function UserMenu() {
  const { data: session, status } = useSession();

  if (status === "authenticated" && session?.user) {
    const displayName =
      session.user.name?.trim().split(/\s+/)[0] || "Account";

    return (
      <div className="hidden items-center gap-2 lg:flex">
        {session.user.role === "ADMIN" ? (
          <Link
            href="/admin"
            className="rounded-full px-3 py-2.5 text-sm font-semibold text-ink hover:bg-brand/5"
          >
            Admin
          </Link>
        ) : null}
        <Link
          href="/account"
          className="rounded-full px-3 py-2.5 text-sm font-semibold text-ink hover:bg-brand/5"
        >
          {displayName}
        </Link>
        <Link
          href="/orders"
          className="rounded-full px-3 py-2.5 text-sm font-semibold text-ink hover:bg-brand/5"
        >
          Orders
        </Link>
        <button
          type="button"
          onClick={() => void signOut({ callbackUrl: "/" })}
          className="rounded-full border border-ink/10 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="hidden items-center gap-2 lg:flex">
      <Link
        href="/login"
        className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        Log in
      </Link>
      <Link
        href="/register"
        className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        Register
      </Link>
    </div>
  );
}
