"use client";

import ProductCard from "@/components/store/ProductCard";
import AddToCartButton from "@/components/store/AddToCartButton";
import type { CartProduct } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";

interface WishlistGridProps {
  items: CartProduct[];
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function WishlistGrid({ items }: WishlistGridProps) {
  const removeItem = useWishlistStore((state) => state.removeItem);

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.productId}>
          <ProductCard
            id={item.productId}
            name={item.name}
            category={item.category}
            brand={item.brand}
            image={item.image}
            imageAlt={item.name}
            price={formatPrice(item.price)}
            priceValue={item.price}
            stock={item.stock}
            rating={item.rating.toFixed(1)}
            reviewCount={item.numReviews}
            href={`/products/${item.productId}`}
            showWishlistButton={false}
            showAddToCartButton={false}
          />
          <div className="mt-2 grid grid-cols-[1fr_auto] items-start gap-2">
            <AddToCartButton
              product={item}
              label="Move to Cart"
              onAdded={() => removeItem(item.productId)}
            />
            <button
              type="button"
              onClick={() => removeItem(item.productId)}
              className="min-h-11 rounded-full border border-ink/10 px-3 text-xs font-semibold text-ink transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 sm:px-4 sm:text-sm"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
