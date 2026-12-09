"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import Badge from "@/components/ui/Badge";
import QuantitySelector from "@/components/store/QuantitySelector";
import AddToCartButton from "@/components/store/AddToCartButton";
import WishlistButton from "@/components/store/WishlistButton";
import type { CartProduct } from "@/lib/stores/cart-store";

interface ProductInformationProps {
  id: string;
  image: string;
  name: string;
  brand?: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory?: string;
  rating: number;
  numReviews: number;
  variants: Array<{
    name: string;
    value: string;
    sku?: string;
    priceAdjustment?: number;
    stock?: number;
  }>;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function ProductInformation({
  id,
  image,
  name,
  brand,
  description,
  price,
  stock,
  category,
  subCategory,
  rating,
  numReviews,
  variants,
}: ProductInformationProps) {
  const [quantity, setQuantity] = useState(1);
  const inStock = stock > 0;
  const cartProduct: CartProduct = {
    productId: id,
    name,
    category,
    brand: brand ?? "",
    price,
    image: image || "/images/product-placeholder.svg",
    rating,
    numReviews,
    stock,
  };

  return (
    <section aria-labelledby="product-title">
      <Badge tone={inStock ? "accent" : "sale"}>
        {inStock ? "In stock" : "Out of stock"}
      </Badge>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-brand/60">
        {category}
        {subCategory ? ` / ${subCategory}` : ""}
      </p>
      <h1
        id="product-title"
        className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-brand sm:text-4xl"
      >
        {name}
      </h1>
      {brand ? <p className="mt-2 text-base text-ink/60">{brand}</p> : null}

      <div className="mt-4 flex items-center gap-2 text-sm text-ink/60">
        <Star
          aria-hidden="true"
          size={17}
          className="fill-amber-400 text-amber-400"
        />
        <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
        <span>
          ({numReviews} {numReviews === 1 ? "review" : "reviews"})
        </span>
      </div>

      <p className="mt-6 text-3xl font-semibold tracking-tight text-brand">
        {formatPrice(price)}
      </p>
      <p className="mt-5 whitespace-pre-line text-sm leading-7 text-ink/65 sm:text-base">
        {description}
      </p>

      {variants.length > 0 ? (
        <dl className="mt-6 grid grid-cols-2 gap-3">
          {variants.map((variant) => (
            <div
              key={`${variant.name}-${variant.value}`}
              className="rounded-xl bg-paper p-3"
            >
              <dt className="text-xs font-medium text-ink/50">
                {variant.name}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {variant.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="mt-7 flex flex-wrap items-end gap-3">
        <QuantitySelector
          value={quantity}
          max={stock}
          onChange={setQuantity}
        />
        <div className="min-w-0 flex-1 sm:flex-none">
          <AddToCartButton
            product={cartProduct}
            quantity={quantity}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          />
        </div>
        <WishlistButton product={cartProduct} />
      </div>
    </section>
  );
}
