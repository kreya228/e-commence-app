"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartProduct } from "@/lib/stores/cart-store";

interface WishlistStore {
  items: CartProduct[];
  hasHydrated: boolean;
  setHasHydrated: (hasHydrated: boolean) => void;
  toggleItem: (product: CartProduct) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      toggleItem: (product) =>
        set((state) => ({
          items: state.items.some(
            (item) => item.productId === product.productId,
          )
            ? state.items.filter(
                (item) => item.productId !== product.productId,
              )
            : [...state.items, product],
        })),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "dashflow-guest-wishlist",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error("Could not restore the saved guest wishlist.", error);
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);
