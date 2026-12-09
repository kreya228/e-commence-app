"use client";

import { Heart } from "lucide-react";
import type { CartProduct } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";

interface WishlistButtonProps {
  product: CartProduct;
  className?: string;
}

export default function WishlistButton({
  product,
  className,
}: WishlistButtonProps) {
  const isSaved = useWishlistStore((state) =>
    state.items.some((item) => item.productId === product.productId),
  );
  const hasHydrated = useWishlistStore((state) => state.hasHydrated);
  const toggleItem = useWishlistStore((state) => state.toggleItem);

  return (
    <button
      type="button"
      disabled={!hasHydrated}
      aria-pressed={isSaved}
      aria-label={
        isSaved
          ? `Remove ${product.name} from wishlist`
          : `Add ${product.name} to wishlist`
      }
      title={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      onClick={() => toggleItem(product)}
      className={
        className ??
        "inline-flex size-11 items-center justify-center rounded-full border border-ink/10 text-brand transition hover:border-brand hover:bg-brand/5 disabled:cursor-not-allowed disabled:opacity-50"
      }
    >
      <Heart
        aria-hidden="true"
        size={19}
        className={isSaved ? "fill-rose-500 text-rose-500" : ""}
      />
    </button>
  );
}
