"use client";

import { useState } from "react";
import ProductImage from "@/components/store/ProductImage";

interface ProductGalleryProps {
  images: string[];
  productName: string;
  discountPercentage?: number | null;
}

export default function ProductGallery({
  images,
  productName,
  discountPercentage,
}: ProductGalleryProps) {
  const galleryImages = images.filter((image) => image.trim().length > 0);
  const displayImages = galleryImages.length > 0 ? galleryImages : [""];
  const [activeImage, setActiveImage] = useState(0);

  return (
    <div className="space-y-4">
      <div className="group relative aspect-square overflow-hidden rounded-3xl border border-ink/10 bg-[#f8f8f5] sm:aspect-[4/3] lg:aspect-square">
        <ProductImage
          src={displayImages[activeImage]}
          alt={`${productName} product image ${activeImage + 1}`}
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain p-6 transition duration-500 group-hover:scale-[1.03] sm:p-10"
        />
        {discountPercentage ? (
          <span className="absolute left-4 top-4 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-xs">
            Save {discountPercentage}%
          </span>
        ) : null}
      </div>

      {displayImages.length > 1 ? (
        <div
          className="flex gap-3 overflow-x-auto pb-2"
          aria-label="Product image thumbnails"
        >
          {displayImages.map((thumbnail, index) => (
            <button
              key={`${thumbnail}-${index}`}
              type="button"
              onClick={() => setActiveImage(index)}
              aria-label={`Show product image ${index + 1}`}
              aria-pressed={activeImage === index}
              className={`relative size-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-[#f8f8f5] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                activeImage === index
                  ? "border-brand shadow-xs"
                  : "border-ink/10 opacity-75 hover:opacity-100"
              }`}
            >
              <ProductImage
                src={thumbnail}
                alt={`${productName} thumbnail ${index + 1}`}
                sizes="80px"
                className="object-contain p-2"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
