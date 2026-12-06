"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import WishlistGrid from "@/components/store/WishlistGrid";
import Container from "@/components/ui/Container";

export default function WishlistPage() {
  const items = useWishlistStore((state) => state.items);
  const hasHydrated = useWishlistStore((state) => state.hasHydrated);

  return (
    <main className="min-h-[65vh] py-10 sm:py-14">
      <Container>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">
          Saved for later
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
          Your wishlist
        </h1>
        {!hasHydrated ? (
          <div
            role="status"
            className="mt-8 h-64 animate-pulse rounded-3xl bg-sand"
          />
        ) : items.length > 0 ? (
          <div className="mt-7">
            <WishlistGrid items={items} />
          </div>
        ) : (
          <section className="mt-8 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-ink/15 bg-white/70 px-6 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-accent/60 text-brand">
              <Heart aria-hidden="true" size={24} />
            </span>
            <h2 className="mt-4 text-xl font-semibold text-brand">
              Your wishlist is empty
            </h2>
            <p className="mt-2 text-sm text-ink/55">
              Save a product you like and find it here later.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand/90"
            >
              Browse Products
            </Link>
          </section>
        )}
      </Container>
    </main>
  );
}
