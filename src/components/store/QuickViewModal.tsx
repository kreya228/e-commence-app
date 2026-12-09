"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Star, X } from "lucide-react";
import ProductImage from "@/components/store/ProductImage";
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

export interface QuickViewProduct {
  id: string;
  name: string;
  description?: string;
  category: string;
  brand?: string;
  images: string[];
  price: number;
  discountPrice?: number;
  stock: number;
  rating: number;
  numReviews: number;
  href: string;
}

export default function QuickViewModal({
  product,
  onClose,
}: {
  product: QuickViewProduct;
  onClose: () => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct = getDiscountPercentage(product.price, product.discountPrice);
  const isDiscounted = hasActiveDiscount(product.price, product.discountPrice);
  const inStock = product.stock > 0;
  const images = product.images.length > 0 ? product.images : [""];

  const cartProduct: CartProduct = {
    productId: product.id,
    name: product.name,
    category: product.category,
    brand: product.brand ?? "",
    price: effectivePrice,
    image: images[0] || "/images/product-placeholder.svg",
    rating: product.rating,
    numReviews: product.numReviews,
    stock: product.stock,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-ink/10 bg-white p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-full border border-ink/10 bg-white text-ink/70 transition hover:bg-paper hover:text-ink"
        >
          <X size={18} />
        </button>

        <div className="grid gap-6 md:grid-cols-2 md:items-start">
          <div className="space-y-3">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-ink/8 bg-[#f7f7f2]">
              <ProductImage
                src={images[activeImage]}
                alt={product.name}
                sizes="(max-width: 768px) 90vw, 360px"
                className="object-contain p-5"
              />
              {discountPct ? (
                <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white">
                  -{discountPct}%
                </span>
              ) : null}
            </div>

            {images.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.slice(0, 4).map((img, index) => (
                  <button
                    key={`${img}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`relative size-14 shrink-0 overflow-hidden rounded-xl border bg-[#f7f7f2] transition ${
                      activeImage === index
                        ? "border-brand ring-2 ring-brand/20"
                        : "border-ink/10 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <ProductImage
                      src={img}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      sizes="56px"
                      className="object-contain p-1.5"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand/65">
                {product.category}
              </span>
              {product.brand ? (
                <>
                  <span className="text-ink/25">·</span>
                  <span className="text-xs font-medium text-ink/60">
                    {product.brand}
                  </span>
                </>
              ) : null}
            </div>

            <h2
              id="quick-view-title"
              className="mt-2 text-2xl font-semibold tracking-tight text-ink"
            >
              {product.name}
            </h2>

            <div className="mt-2.5 flex items-center gap-2 text-sm text-ink/60">
              <div className="flex items-center gap-1">
                <Star
                  aria-hidden="true"
                  size={15}
                  className="fill-amber-400 text-amber-400"
                />
                <span className="font-semibold text-ink">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <span>
                ({product.numReviews}{" "}
                {product.numReviews === 1 ? "review" : "reviews"})
              </span>
              <span className="text-ink/20">|</span>
              <span
                className={`text-xs font-semibold ${
                  inStock ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {inStock
                  ? product.stock <= 5
                    ? `Only ${product.stock} left`
                    : "In Stock"
                  : "Out of Stock"}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl font-bold tracking-tight text-brand">
                {formatPrice(effectivePrice)}
              </span>
              {isDiscounted ? (
                <span className="text-sm text-ink/45 line-through">
                  {formatPrice(product.price)}
                </span>
              ) : null}
            </div>

            {product.description ? (
              <p className="mt-4 line-clamp-4 text-sm leading-6 text-ink/65">
                {product.description}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-end gap-3">
              <QuantitySelector
                value={quantity}
                max={product.stock}
                onChange={setQuantity}
              />
              <div className="min-w-0 flex-1">
                <AddToCartButton
                  product={cartProduct}
                  quantity={quantity}
                  onAdded={() => {}}
                />
              </div>
              <WishlistButton product={cartProduct} />
            </div>

            <Link
              href={product.href}
              onClick={onClose}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
            >
              View Full Product Details
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
