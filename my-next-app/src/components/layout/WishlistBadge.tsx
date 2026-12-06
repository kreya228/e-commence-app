"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist-store";

export default function WishlistBadge() {
  const count = useWishlistStore((state) =>
    state.hasHydrated ? state.items.length : 0,
  );

  return (
    <Link
      href="/wishlist"
      aria-label={`Wishlist, ${count} saved ${count === 1 ? "item" : "items"}`}
      className="relative inline-flex size-10 items-center justify-center rounded-full text-ink transition hover:bg-brand/5 sm:size-11"
    >
      <Heart aria-hidden="true" size={20} strokeWidth={1.8} />
      {count > 0 ? (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-brand">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
