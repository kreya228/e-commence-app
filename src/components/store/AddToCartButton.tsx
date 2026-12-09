"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { validateCartAvailability } from "@/lib/cart-availability";
import type { CartProduct } from "@/lib/stores/cart-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useToastStore } from "@/lib/stores/toast-store";

interface AddToCartButtonProps {
  product: CartProduct;
  quantity?: number;
  label?: string;
  className?: string;
  onAdded?: () => void;
}

export default function AddToCartButton({
  product,
  quantity = 1,
  label = "Add to Cart",
  className,
  onAdded,
}: AddToCartButtonProps) {
  const [message, setMessage] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const hasHydrated = useCartStore((state) => state.hasHydrated);

  async function addToCart() {
    setIsAdding(true);
    setMessage("");
    try {
      const currentItem = useCartStore
        .getState()
        .items.find((item) => item.productId === product.productId);
      const requestedQuantity = (currentItem?.quantity ?? 0) + quantity;
      const [result] = await validateCartAvailability([
        { productId: product.productId, quantity: requestedQuantity },
      ]);

      if (result.status !== "available") {
        setMessage(result.error);
        useToastStore.getState().push({
          title: "Could not add to cart",
          description: result.error,
          tone: "error",
        });
        return;
      }

      useCartStore.getState().replaceItem(result.item);
      setMessage(`${product.name} added to your cart.`);
      useToastStore.getState().push({
        title: "Added to Cart",
        description: `${product.name} (${result.item.quantity} in cart)`,
        tone: "success",
        href: "/cart",
        hrefLabel: "View Cart",
      });
      onAdded?.();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The product could not be added to your cart.",
      );
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={addToCart}
        disabled={!hasHydrated || isAdding || product.stock < 1}
        className={
          className ??
          "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50"
        }
      >
        <ShoppingBag aria-hidden="true" size={17} />
        {isAdding ? "Adding…" : product.stock < 1 ? "Out of Stock" : label}
      </button>
      <p className="mt-1 min-h-4 text-xs leading-4 text-ink/60" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
