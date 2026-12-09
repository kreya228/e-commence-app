"use client";

import { Menu } from "lucide-react";

export default function AdminHeader({
  name,
  email,
  onMenu,
}: {
  name: string;
  email: string;
  onMenu: () => void;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "A";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-ink/10 bg-paper/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button type="button" onClick={onMenu} aria-label="Open navigation" className="rounded-xl border border-ink/10 bg-white p-2.5 lg:hidden">
        <Menu size={20} />
      </button>
      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-ink">{name}</p>
          <p className="text-xs text-ink/50">{email}</p>
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-bold text-white">{initials}</div>
      </div>
    </header>
  );
}
