"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { signOut, useSession } from "next-auth/react";

export interface NavigationItem {
  href: string;
  label: string;
}

interface MobileMenuProps {
  items: NavigationItem[];
}

export default function MobileMenu({ items }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: session, status } = useSession();

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-controls="mobile-navigation"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex size-10 items-center justify-center rounded-full text-ink transition hover:bg-brand/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:size-11"
      >
        {isOpen ? (
          <X aria-hidden="true" size={22} />
        ) : (
          <Menu aria-hidden="true" size={22} />
        )}
      </button>

      {isOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="absolute inset-x-0 top-full border-t border-ink/5 bg-white px-4 pb-6 pt-3 shadow-xl sm:px-6"
        >
          <ul className="mx-auto max-w-7xl divide-y divide-ink/5">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={closeMenu}
                  className="block py-3.5 text-base font-medium text-ink transition hover:text-brand"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {status === "authenticated" && session?.user ? (
            <div className="mx-auto mt-5 grid max-w-7xl grid-cols-2 gap-3">
              <Link href="/account" onClick={closeMenu} className="flex min-h-11 items-center justify-center rounded-full border border-ink/10 px-4 text-sm font-semibold text-ink">
                Account
              </Link>
              <Link href="/orders" onClick={closeMenu} className="flex min-h-11 items-center justify-center rounded-full border border-ink/10 px-4 text-sm font-semibold text-ink">
                Orders
              </Link>
              {session.user.role === "ADMIN" ? (
                <Link href="/admin" onClick={closeMenu} className="flex min-h-11 items-center justify-center rounded-full border border-ink/10 px-4 text-sm font-semibold text-ink">
                  Admin
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => void signOut({ callbackUrl: "/" })}
                className="flex min-h-11 items-center justify-center rounded-full bg-rose-600 px-4 text-sm font-semibold text-white"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="mx-auto mt-5 flex max-w-7xl gap-3">
              <Link
                href="/login"
                onClick={closeMenu}
                className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-ink/10 px-4 text-sm font-semibold text-ink"
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={closeMenu}
                className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand px-4 text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      ) : null}
    </div>
  );
}
