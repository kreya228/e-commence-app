"use client";

import { useState } from "react";
import Image from "next/image";

const fallbackImage = "/images/product-placeholder.svg";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({
  images,
  productName,
}: ProductGalleryProps) {
  const galleryImages = images.filter((image) => image.trim().length > 0);
  const [activeImage, setActiveImage] = useState(0);
  const [failedImages, setFailedImages] = useState<Set<number>>(() => new Set());
  const image =
    galleryImages[activeImage] && !failedImages.has(activeImage)
      ? galleryImages[activeImage]
      : fallbackImage;

  function markImageAsFailed(index: number) {
    setFailedImages((current) => new Set(current).add(index));
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-sand sm:aspect-[4/3] lg:aspect-square">
        <Image
          src={image}
          alt={`${productName} product image ${activeImage + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          unoptimized
          onError={() => markImageAsFailed(activeImage)}
          className="object-contain p-4 sm:p-8"
        />
      </div>
      {galleryImages.length > 1 ? (
        <div
          className="flex gap-3 overflow-x-auto pb-2"
          aria-label="Product image thumbnails"
        >
          {galleryImages.map((thumbnail, index) => (
            <button
              key={`${thumbnail}-${index}`}
              type="button"
              onClick={() => setActiveImage(index)}
              aria-label={`Show product image ${index + 1}`}
              aria-pressed={activeImage === index}
              className={`relative size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-sand transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                activeImage === index ? "border-brand" : "border-transparent"
              }`}
            >
              <Image
                src={failedImages.has(index) ? fallbackImage : thumbnail}
                alt=""
                fill
                sizes="80px"
                unoptimized
                onError={() => markImageAsFailed(index)}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
