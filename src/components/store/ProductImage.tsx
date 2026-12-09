"use client";

import { useState } from "react";
import Image from "next/image";

const FALLBACK_IMAGE = "/images/product-placeholder.svg";

function normalizeImageSrc(src?: string | null): string {
  if (!src) return FALLBACK_IMAGE;
  const trimmed = src.trim();
  if (!trimmed) return FALLBACK_IMAGE;
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }
  return FALLBACK_IMAGE;
}

interface ProductImageProps {
  src?: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

export default function ProductImage({
  src,
  alt,
  sizes = "(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 25vw",
  priority = false,
  className = "object-contain p-3",
}: ProductImageProps) {
  const resolved = normalizeImageSrc(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const displaySrc = failedSrc === resolved ? FALLBACK_IMAGE : resolved;

  return (
    <Image
      src={displaySrc}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      onError={() => {
        if (displaySrc !== FALLBACK_IMAGE) {
          setFailedSrc(resolved);
        }
      }}
      className={className}
    />
  );
}
