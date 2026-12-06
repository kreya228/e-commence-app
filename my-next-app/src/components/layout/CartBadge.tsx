"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import CartDrawer from "@/components/cart/CartDrawer";
import {
  getCartItemCount,
  useCartStore,
} from "@/lib/stores/cart-store";

export default function CartBadge() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const count = hasHydrated ? getCartItemCount(items) : 0;

  return (
    <>
      <div className="relative">
        <Link
          href="/cart"
          aria-label={`Shopping cart, ${count} ${count === 1 ? "item" : "items"}`}
          onClick={(event) => {
            if (hasHydrated) {
              event.preventDefault();
              setIsDrawerOpen(true);
            }
          }}
          className="relative inline-flex size-10 items-center justify-center rounded-full text-ink transition hover:bg-brand/5 sm:size-11"
        >
          <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} />
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-brand">
            {count > 99 ? "99+" : count}
          </span>
        </Link>
      </div>
      <CartDrawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </>
  );
}
