"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/pricing";
import { getCartTotal, type CartLineItem } from "@/lib/stores/cart-store";

interface CartSummaryProps {
  items: CartLineItem[];
  isVerified: boolean;
}

const FREE_SHIPPING_THRESHOLD = 999;
const STANDARD_SHIPPING_FEE = 99;

export default function CartSummary({
  items,
  isVerified,
}: CartSummaryProps) {
  const router = useRouter();
  const unavailableCount = items.filter((item) => !item.available).length;
  const hasAvailableItems = items.some((item) => item.available);
  const subtotal = getCartTotal(items);
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const grandTotal = subtotal + shippingFee;

  const canCheckout = isVerified && hasAvailableItems && unavailableCount === 0;

  return (
    <aside className="rounded-3xl border border-ink/5 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold text-brand">Order summary</h2>

      <div className="mt-5 space-y-3 border-b border-ink/10 pb-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-ink/60">Subtotal</span>
          <span className="font-semibold text-ink">
            {formatPrice(subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink/60">Shipping charges</span>
          <span className="font-semibold text-ink">
            {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-base font-bold text-ink">
        <span>Grand total</span>
        <span className="text-brand">{formatPrice(grandTotal)}</span>
      </div>

      <p className="mt-2 text-xs leading-5 text-ink/55">
        {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD
          ? `Add ${formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.`
          : "Cash on Delivery (COD) available at checkout."}
      </p>

      {unavailableCount > 0 ? (
        <p className="mt-3 text-sm text-rose-700" role="status">
          Remove unavailable products before checkout.
        </p>
      ) : null}

      <button
        type="button"
        disabled={!canCheckout}
        onClick={() => {
          if (canCheckout) {
            router.push("/checkout");
          }
        }}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Proceed to Checkout
        <ArrowRight size={16} />
      </button>

      <Link
        href="/products"
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-ink/10 px-5 text-sm font-semibold text-brand transition hover:border-brand hover:bg-brand/5"
      >
        Continue Shopping
      </Link>
    </aside>
  );
}
