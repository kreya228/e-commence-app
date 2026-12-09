"use client";

import Link from "next/link";
import { getCartTotal, type CartLineItem } from "@/lib/stores/cart-store";

interface CartSummaryProps {
  items: CartLineItem[];
  isVerified: boolean;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function CartSummary({
  items,
  isVerified,
}: CartSummaryProps) {
  const unavailableCount = items.filter((item) => !item.available).length;
  const hasAvailableItems = items.some((item) => item.available);

  return (
    <aside className="rounded-3xl border border-ink/5 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold text-brand">Order summary</h2>
      <div className="mt-5 flex items-center justify-between border-b border-ink/10 pb-4 text-sm">
        <span className="text-ink/60">Subtotal</span>
        <span className="font-semibold text-ink">
          {formatPrice(getCartTotal(items))}
        </span>
      </div>
      <p className="mt-4 text-xs leading-5 text-ink/55">
        Shipping and taxes are calculated at checkout.
      </p>
      {unavailableCount > 0 ? (
        <p className="mt-3 text-sm text-rose-700" role="status">
          Remove unavailable products before checkout.
        </p>
      ) : null}
      <button
        type="button"
        disabled={!isVerified || !hasAvailableItems || unavailableCount > 0}
        title="Checkout will be available when order and payment functionality is implemented."
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Proceed to Checkout
      </button>
      <p className="mt-2 text-center text-xs text-ink/45">
        Checkout is not available yet.
      </p>
      <Link
        href="/products"
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-ink/10 px-5 text-sm font-semibold text-brand transition hover:border-brand hover:bg-brand/5"
      >
        Continue Shopping
      </Link>
    </aside>
  );
}
