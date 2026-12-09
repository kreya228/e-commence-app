"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";

export default function AuthSync() {
  const { status } = useSession();
  const synchronized = useRef(false);

  useEffect(() => {
    if (status !== "authenticated" || synchronized.current) return;

    void useCartStore.persist.rehydrate();
    void useWishlistStore.persist.rehydrate();

    const timer = window.setTimeout(() => {
      synchronized.current = true;
      void synchronize();
    }, 150);

    async function synchronize() {
      try {
        const cart = useCartStore.getState();
        const guestCart = cart.items.map(({ productId, quantity }) => ({
          productId,
          quantity,
        }));

        if (guestCart.length > 0) {
          const cartResponse = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: guestCart }),
          });
          if (!cartResponse.ok) throw new Error("Cart synchronization failed.");
        }

        const loadedCart = await fetch("/api/cart").then((response) => {
          if (!response.ok) throw new Error("Merged cart could not be loaded.");
          return response.json() as Promise<{
            items: Array<{ product: string; quantity: number }>;
          }>;
        });

        if (loadedCart.items.length > 0) {
          const availability = await fetch("/api/cart/availability", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: loadedCart.items.map((item) => ({
                productId: item.product,
                quantity: item.quantity,
              })),
            }),
          });
          const payload = (await availability.json()) as {
            results?: Array<{ item?: typeof cart.items[number]; status: string }>;
          };
          if (availability.ok && Array.isArray(payload.results)) {
            const mergedItems = payload.results
              .map((result) => result.item)
              .filter((item): item is typeof cart.items[number] => Boolean(item));
            cart.replaceItems(mergedItems);
          }
        } else if (guestCart.length > 0) {
          cart.clear();
        }

        const wishlist = useWishlistStore.getState();
        const guestWishlist = wishlist.items.map((item) => item.productId);
        const existingResponse = await fetch("/api/wishlist");

        if (existingResponse.ok) {
          const existingPayload = (await existingResponse.json()) as {
            productIds?: string[];
          };
          const mergedWishlist = Array.from(
            new Set([...(existingPayload.productIds ?? []), ...guestWishlist]),
          );

          const saveResponse = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productIds: mergedWishlist }),
          });
          if (!saveResponse.ok) throw new Error("Wishlist synchronization failed.");
        }
      } catch (error) {
        console.error("Authentication state synchronization failed.", error);
      }
    }

    return () => window.clearTimeout(timer);
  }, [status]);

  return null;
}
