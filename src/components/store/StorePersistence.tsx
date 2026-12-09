"use client";

import { useEffect } from "react";
import ToastViewport from "@/components/ui/ToastViewport";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";

export default function StorePersistence() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useWishlistStore.persist.rehydrate();
  }, []);

  return <ToastViewport />;
}
