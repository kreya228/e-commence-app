"use client";

import { useState } from "react";
import { CheckCircle2, ShieldCheck, Star, Truck, XCircle } from "lucide-react";
import Badge from "@/components/ui/Badge";
import QuantitySelector from "@/components/store/QuantitySelector";
import AddToCartButton from "@/components/store/AddToCartButton";
import WishlistButton from "@/components/store/WishlistButton";
import {
  formatPrice,
  getDiscountPercentage,
  getEffectivePrice,
  hasActiveDiscount,
} from "@/lib/pricing";
import type { CartProduct } from "@/lib/stores/cart-store";

interface ProductInformationProps {
  id: string;
  image: string;
  name: string;
  brand?: string;
  description: string;
  price: number;
  discountPrice?: number;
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

export default function ProductInformation({
  id,
  image,
  name,
  brand,
  description,
  price,
  discountPrice,
  stock,
  category,
  subCategory,
  rating,
  numReviews,
  variants,
}: ProductInformationProps) {
  const [quantity, setQuantity] = useState(1);
  const inStock = stock > 0;
  const effectivePrice = getEffectivePrice(price, discountPrice);
  const isDiscounted = hasActiveDiscount(price, discountPrice);
  const discountPct = getDiscountPercentage(price, discountPrice);

  const cartProduct: CartProduct = {
    productId: id,
    name,
    category,
    brand: brand ?? "",
    price: effectivePrice,
    image: image || "/images/product-placeholder.svg",
    rating,
    numReviews,
    stock,
  };

  const specifications: Array<{ label: string; value: string }> = [
    { label: "Category", value: category },
    ...(subCategory ? [{ label: "Subcategory", value: subCategory }] : []),
    ...(brand ? [{ label: "Brand", value: brand }] : []),
    {
      label: "Availability",
      value: inStock ? `${stock} in stock` : "Out of stock",
    },
    ...variants.map((variant) => ({
      label: variant.name,
      value: variant.sku ? `${variant.value} (${variant.sku})` : variant.value,
    })),
  ];

  return (
    <section aria-labelledby="product-title" className="flex flex-col">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={inStock ? "accent" : "sale"}>
          {inStock ? (stock <= 5 ? `Low Stock (${stock} left)` : "In Stock") : "Out of Stock"}
        </Badge>
        {discountPct ? (
          <Badge tone="sale">-{discountPct}% OFF</Badge>
        ) : null}
      </div>

      <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-brand/60">
        {category}
        {subCategory ? ` / ${subCategory}` : ""}
        {brand ? ` · ${brand}` : ""}
      </p>

      <h1
        id="product-title"
        className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-brand sm:text-4xl"
      >
        {name}
      </h1>

      <div className="mt-3.5 flex flex-wrap items-center gap-3 text-sm text-ink/65">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                aria-hidden="true"
                size={15}
                className={
                  i < Math.round(rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-ink/20"
                }
              />
            ))}
          </div>
          <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
          <span>
            ({numReviews} {numReviews === 1 ? "review" : "reviews"})
          </span>
        </div>
        <span className="text-ink/20">|</span>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
            inStock ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {inStock ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
          {inStock ? "Ready to ship" : "Currently unavailable"}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-baseline gap-3 rounded-2xl border border-ink/8 bg-white p-4">
        <span className="text-3xl font-bold tracking-tight text-brand">
          {formatPrice(effectivePrice)}
        </span>
        {isDiscounted ? (
          <>
            <span className="text-base text-ink/45 line-through">
              {formatPrice(price)}
            </span>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
              You save {formatPrice(price - effectivePrice)}
            </span>
          </>
        ) : null}
      </div>

      <p className="mt-5 whitespace-pre-line text-sm leading-7 text-ink/70 sm:text-base">
        {description}
      </p>

      <div className="mt-7 flex flex-wrap items-end gap-3">
        <QuantitySelector
          value={quantity}
          max={stock}
          onChange={setQuantity}
        />
        <div className="min-w-0 flex-1 sm:flex-none sm:min-w-52">
          <AddToCartButton
            product={cartProduct}
            quantity={quantity}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        <WishlistButton product={cartProduct} />
      </div>

      <div className="mt-6 grid gap-3 rounded-2xl border border-ink/8 bg-white/80 p-4 text-xs text-ink/70 sm:grid-cols-2">
        <div className="flex items-center gap-2.5">
          <Truck size={16} className="shrink-0 text-brand" />
          <span>Cash on Delivery available at checkout</span>
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck size={16} className="shrink-0 text-brand" />
          <span>Quality checked &amp; securely packaged</span>
        </div>
      </div>

      {/* Product Specifications */}
      <div className="mt-7 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink/70">
          Product Specifications
        </h2>
        <dl className="mt-3 divide-y divide-ink/8 text-sm">
          {specifications.map((spec) => (
            <div
              key={`${spec.label}-${spec.value}`}
              className="flex items-center justify-between gap-4 py-2.5"
            >
              <dt className="text-ink/55">{spec.label}</dt>
              <dd className="text-right font-semibold text-ink">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
