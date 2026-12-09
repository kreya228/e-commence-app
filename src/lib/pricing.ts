export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

export function hasActiveDiscount(
  price: number,
  discountPrice?: number,
): discountPrice is number {
  return (
    typeof discountPrice === "number" &&
    Number.isFinite(discountPrice) &&
    discountPrice >= 0 &&
    discountPrice < price
  );
}

export function getEffectivePrice(price: number, discountPrice?: number): number {
  return hasActiveDiscount(price, discountPrice) ? discountPrice : price;
}

export function getDiscountPercentage(
  price: number,
  discountPrice?: number,
): number | null {
  if (!hasActiveDiscount(price, discountPrice) || price <= 0) {
    return null;
  }
  const pct = Math.round(((price - discountPrice) / price) * 100);
  return pct > 0 ? pct : null;
}
