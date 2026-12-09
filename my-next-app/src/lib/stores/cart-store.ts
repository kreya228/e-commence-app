"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartProduct {
  productId: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  image: string;
  rating: number;
  numReviews: number;
  stock: number;
}

export interface CartLineItem extends CartProduct {
  quantity: number;
  available: boolean;
}

interface CartStore {
  items: CartLineItem[];
  hasHydrated: boolean;
  setHasHydrated: (hasHydrated: boolean) => void;
  addItem: (product: CartProduct, quantity: number) => string | null;
  replaceItem: (item: CartLineItem) => void;
  replaceItems: (items: CartLineItem[]) => void;
  updateQuantity: (productId: string, quantity: number) => boolean;
  markUnavailable: (productId: string) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      addItem: (product, quantity) => {
        const existing = get().items.find(
          (item) => item.productId === product.productId,
        );
        const nextQuantity = (existing?.quantity ?? 0) + quantity;

        if (!Number.isInteger(quantity) || quantity < 1) {
          return "Choose a quantity of at least one.";
        }
        if (product.stock < 1) {
          return "This product is out of stock.";
        }
        if (nextQuantity > product.stock) {
          return `Only ${product.stock} item${product.stock === 1 ? "" : "s"} available.`;
        }

        set((state) => ({
          items: [
            ...state.items.filter(
              (item) => item.productId !== product.productId,
            ),
            { ...product, quantity: nextQuantity, available: true },
          ],
        }));
        return null;
      },
      replaceItem: (item) =>
        set((state) => ({
          items: [
            ...state.items.filter(
              (existing) => existing.productId !== item.productId,
            ),
            item,
          ],
        })),
      replaceItems: (items) => set({ items }),
      updateQuantity: (productId, quantity) => {
        const item = get().items.find(
          (cartItem) => cartItem.productId === productId,
        );
        if (
          !item ||
          !item.available ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > item.stock
        ) {
          return false;
        }

        set((state) => ({
          items: state.items.map((cartItem) =>
            cartItem.productId === productId
              ? { ...cartItem, quantity }
              : cartItem,
          ),
        }));
        return true;
      },
      markUnavailable: (productId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, available: false, stock: 0 }
              : item,
          ),
        })),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "dashflow-guest-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error("Could not restore the saved guest cart.", error);
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);

export function getCartItemCount(items: CartLineItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function getCartTotal(items: CartLineItem[]) {
  return items.reduce(
    (total, item) =>
      item.available ? total + item.price * item.quantity : total,
    0,
  );
}
