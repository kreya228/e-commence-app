import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import Badge from "../ui/Badge";
import Card from "../ui/Card";
import AddToCartButton from "@/components/store/AddToCartButton";
import WishlistButton from "@/components/store/WishlistButton";
import type { CartProduct } from "@/lib/stores/cart-store";

export interface ProductCardProps {
  id?: string;
  name: string;
  category: string;
  brand?: string;
  image?: string;
  imageAlt: string;
  price: string;
  priceValue?: number;
  stock?: number;
  discountPrice?: string;
  rating: string;
  reviewCount: number;
  badge?: string;
  href?: string;
  showWishlistButton?: boolean;
  showAddToCartButton?: boolean;
}

export default function ProductCard({
  id,
  name,
  category,
  brand,
  image,
  imageAlt,
  price,
  priceValue,
  stock,
  discountPrice,
  rating,
  reviewCount,
  badge,
  href,
  showWishlistButton = true,
  showAddToCartButton = true,
}: ProductCardProps) {
  const productHref =
    href ??
    `/products?${new URLSearchParams({ search: name }).toString()}`;
  const cartProduct: CartProduct | null =
    id !== undefined && priceValue !== undefined && stock !== undefined
      ? {
          productId: id,
          name,
          category,
          brand: brand ?? "",
          price: priceValue,
          image: image || "/images/product-placeholder.svg",
          rating: Number(rating) || 0,
          numReviews: reviewCount,
          stock,
        }
      : null;

  return (
    <Card interactive className="group overflow-hidden">
      <div className="relative aspect-[4/4.5] overflow-hidden bg-sand">
        <Image
          src={image || "/images/product-placeholder.svg"}
          alt={imageAlt}
          fill
          sizes="(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 25vw"
          unoptimized
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        {badge ? (
          <Badge
            tone={badge === "Bestseller" ? "brand" : "accent"}
            className="absolute left-3 top-3"
          >
            {badge}
          </Badge>
        ) : null}
        {showWishlistButton && cartProduct ? (
          <WishlistButton
            product={cartProduct}
            className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-white/95 text-brand shadow-sm transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-80"
          />
        ) : showWishlistButton ? (
          <span className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-white/95 text-brand">
            <Heart aria-hidden="true" size={18} />
          </span>
        ) : null}
      </div>
      <div className="p-4 sm:p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-ink/45">
          {category}
        </p>
        <h3 className="mt-1.5 line-clamp-1 text-base font-semibold text-ink sm:text-lg">
          {name}
        </h3>
        {brand ? (
          <p className="mt-1 text-sm text-ink/55">{brand}</p>
        ) : null}
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="font-semibold text-brand">
            {discountPrice ? (
              <>
                <span>{discountPrice}</span>
                <span className="ml-2 text-sm font-normal text-ink/45 line-through">
                  {price}
                </span>
              </>
            ) : (
              price
            )}
          </p>
          <span className="inline-flex items-center gap-1 text-xs text-ink/60">
            <Star
              aria-hidden="true"
              size={14}
              className="fill-amber-400 text-amber-400"
            />
            <span className="font-semibold text-ink">{rating}</span>
            <span>({reviewCount})</span>
          </span>
        </div>
        <Link
          href={productHref}
          className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-full border border-ink/10 px-4 text-sm font-semibold text-brand transition hover:border-brand hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          View Details
        </Link>
        {showAddToCartButton && cartProduct ? (
          <div className="mt-2">
            <AddToCartButton product={cartProduct} />
          </div>
        ) : null}
      </div>
    </Card>
  );
}
