"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Heart, Star } from "lucide-react";
import AddToCartButton from "@/components/store/AddToCartButton";
import ProductImage from "@/components/store/ProductImage";
import QuickViewModal from "@/components/store/QuickViewModal";
import WishlistButton from "@/components/store/WishlistButton";
import {
  formatPrice,
  getDiscountPercentage,
  getEffectivePrice,
  hasActiveDiscount,
} from "@/lib/pricing";
import type { CartProduct } from "@/lib/stores/cart-store";

export interface ProductCardProps {
  id?: string;
  name: string;
  description?: string;
  category: string;
  brand?: string;
  image?: string;
  images?: string[];
  imageAlt: string;
  price: string;
  priceValue?: number;
  discountPrice?: string;
  discountPriceValue?: number;
  stock?: number;
  rating: string;
  reviewCount: number;
  badge?: string;
  href?: string;
  layout?: "grid" | "list";
  showWishlistButton?: boolean;
  showAddToCartButton?: boolean;
  showQuickView?: boolean;
}

export default function ProductCard({
  id,
  name,
  description,
  category,
  brand,
  image,
  images,
  imageAlt,
  price,
  priceValue,
  discountPrice,
  discountPriceValue,
  stock,
  rating,
  reviewCount,
  badge,
  href,
  layout = "grid",
  showWishlistButton = true,
  showAddToCartButton = true,
  showQuickView = true,
}: ProductCardProps) {
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const productHref =
    href ?? `/products?${new URLSearchParams({ search: name }).toString()}`;

  const galleryImages =
    images && images.length > 0 ? images : image ? [image] : [];
  const primaryImage = galleryImages[0];

  const numericPrice = priceValue ?? 0;
  const isDiscounted =
    priceValue !== undefined &&
    hasActiveDiscount(numericPrice, discountPriceValue);
  const effectivePriceValue =
    priceValue !== undefined
      ? getEffectivePrice(numericPrice, discountPriceValue)
      : undefined;
  const discountPct =
    priceValue !== undefined
      ? getDiscountPercentage(numericPrice, discountPriceValue)
      : null;

  const displayCurrentPrice = isDiscounted
    ? formatPrice(effectivePriceValue!)
    : discountPrice ?? price;
  const displayOriginalPrice = isDiscounted
    ? formatPrice(numericPrice)
    : discountPrice
      ? price
      : null;

  const isOutOfStock = stock !== undefined && stock < 1;

  const cartProduct: CartProduct | null =
    id !== undefined && effectivePriceValue !== undefined && stock !== undefined
      ? {
          productId: id,
          name,
          category,
          brand: brand ?? "",
          price: effectivePriceValue,
          image: primaryImage || "/images/product-placeholder.svg",
          rating: Number(rating) || 0,
          numReviews: reviewCount,
          stock,
        }
      : null;

  const canQuickView =
    showQuickView && id !== undefined && priceValue !== undefined && stock !== undefined;

  if (layout === "list") {
    return (
      <>
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white transition duration-300 hover:border-brand/25 hover:shadow-md sm:flex-row">
          <Link
            href={productHref}
            className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#f8f8f5] sm:aspect-square sm:w-56"
          >
            <ProductImage
              src={primaryImage}
              alt={imageAlt}
              sizes="(max-width: 640px) 100vw, 224px"
              className="object-contain p-4 transition duration-500 group-hover:scale-105"
            />
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              {discountPct ? (
                <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  -{discountPct}%
                </span>
              ) : null}
              {badge ? (
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-brand">
                  {badge}
                </span>
              ) : null}
            </div>
          </Link>

          <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand/60">
                  {category}
                  {brand ? ` · ${brand}` : ""}
                </p>
                <span className="inline-flex items-center gap-1 text-xs text-ink/60">
                  <Star
                    aria-hidden="true"
                    size={13}
                    className="fill-amber-400 text-amber-400"
                  />
                  <span className="font-semibold text-ink">{rating}</span>
                  <span>({reviewCount})</span>
                </span>
              </div>

              <Link href={productHref} className="mt-1.5 block">
                <h3 className="text-lg font-semibold text-ink transition group-hover:text-brand">
                  {name}
                </h3>
              </Link>

              {description ? (
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink/60">
                  {description}
                </p>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-ink/8 pt-4">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-brand">
                    {displayCurrentPrice}
                  </span>
                  {displayOriginalPrice ? (
                    <span className="text-xs text-ink/45 line-through">
                      {displayOriginalPrice}
                    </span>
                  ) : null}
                </div>
                <p
                  className={`mt-0.5 text-xs font-medium ${
                    isOutOfStock ? "text-rose-600" : "text-emerald-700"
                  }`}
                >
                  {isOutOfStock ? "Out of stock" : "In stock"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {canQuickView ? (
                  <button
                    type="button"
                    onClick={() => setQuickViewOpen(true)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-ink/12 px-3.5 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
                  >
                    <Eye size={14} />
                    Quick View
                  </button>
                ) : null}
                {showWishlistButton && cartProduct ? (
                  <WishlistButton
                    product={cartProduct}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-ink/12 bg-white text-brand transition hover:border-brand hover:bg-brand/5"
                  />
                ) : null}
                {showAddToCartButton && cartProduct ? (
                  <div className="w-40">
                    <AddToCartButton product={cartProduct} />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </article>

        {quickViewOpen && canQuickView ? (
          <QuickViewModal
            product={{
              id: id!,
              name,
              description,
              category,
              brand,
              images: galleryImages,
              price: priceValue!,
              discountPrice: discountPriceValue,
              stock: stock!,
              rating: Number(rating) || 0,
              numReviews: reviewCount,
              href: productHref,
            }}
            onClose={() => setQuickViewOpen(false)}
          />
        ) : null}
      </>
    );
  }

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-lg">
        <div className="relative aspect-[4/4.2] overflow-hidden bg-[#f8f8f5]">
          <Link
            href={productHref}
            aria-label={`View ${name}`}
            className="block h-full w-full"
          >
            <ProductImage
              src={primaryImage}
              alt={imageAlt}
              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
              className="object-contain p-3 transition duration-500 group-hover:scale-105 sm:p-4"
            />
          </Link>

          <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5 sm:left-3 sm:top-3">
            {discountPct ? (
              <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                -{discountPct}%
              </span>
            ) : null}
            {badge ? (
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide shadow-xs ${
                  badge === "Best Seller"
                    ? "bg-brand text-white"
                    : "bg-accent text-brand"
                }`}
              >
                {badge}
              </span>
            ) : null}
            {isOutOfStock ? (
              <span className="rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Sold Out
              </span>
            ) : null}
          </div>

          <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5 sm:right-3 sm:top-3">
            {showWishlistButton && cartProduct ? (
              <WishlistButton
                product={cartProduct}
                className="flex size-9 items-center justify-center rounded-full border border-ink/10 bg-white/95 text-brand shadow-xs backdrop-blur-xs transition hover:border-brand hover:bg-accent disabled:cursor-not-allowed disabled:opacity-80"
              />
            ) : showWishlistButton ? (
              <span className="flex size-9 items-center justify-center rounded-full border border-ink/10 bg-white/95 text-brand shadow-xs">
                <Heart aria-hidden="true" size={16} />
              </span>
            ) : null}

            {canQuickView ? (
              <button
                type="button"
                onClick={() => setQuickViewOpen(true)}
                aria-label={`Quick view ${name}`}
                title="Quick View"
                className="flex size-9 items-center justify-center rounded-full border border-ink/10 bg-white/95 text-ink/75 shadow-xs backdrop-blur-xs transition hover:border-brand hover:bg-brand hover:text-white"
              >
                <Eye aria-hidden="true" size={16} />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-brand/60 sm:text-[11px]">
              {category}
              {brand ? ` · ${brand}` : ""}
            </p>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-ink/60">
              <Star
                aria-hidden="true"
                size={12}
                className="fill-amber-400 text-amber-400"
              />
              <span className="font-semibold text-ink">{rating}</span>
              <span className="hidden sm:inline">({reviewCount})</span>
            </span>
          </div>

          <Link href={productHref} className="mt-1.5 block flex-1">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink transition group-hover:text-brand sm:text-base">
              {name}
            </h3>
          </Link>

          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-brand sm:text-lg">
              {displayCurrentPrice}
            </span>
            {displayOriginalPrice ? (
              <span className="text-xs text-ink/45 line-through">
                {displayOriginalPrice}
              </span>
            ) : null}
          </div>

          {showAddToCartButton && cartProduct ? (
            <div className="mt-3 pt-1">
              <AddToCartButton product={cartProduct} />
            </div>
          ) : (
            <Link
              href={productHref}
              className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-full border border-ink/12 px-4 text-xs font-semibold text-brand transition hover:border-brand hover:bg-brand hover:text-white sm:text-sm"
            >
              View Details
            </Link>
          )}
        </div>
      </article>

      {quickViewOpen && canQuickView ? (
        <QuickViewModal
          product={{
            id: id!,
            name,
            description,
            category,
            brand,
            images: galleryImages,
            price: priceValue!,
            discountPrice: discountPriceValue,
            stock: stock!,
            rating: Number(rating) || 0,
            numReviews: reviewCount,
            href: productHref,
          }}
          onClose={() => setQuickViewOpen(false)}
        />
      ) : null}
    </>
  );
}
