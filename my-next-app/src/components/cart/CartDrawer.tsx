"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import { getCartTotal, useCartStore } from "@/lib/stores/cart-store";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const items = useCartStore((state) => state.items);
  const previewItems = items.slice(0, 4);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <button
        type="button"
        aria-label="Close shopping cart"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="relative flex h-full w-full max-w-md flex-col bg-paper p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-ink/10 pb-4">
          <h2 id="cart-drawer-title" className="text-xl font-semibold text-brand">
            Your cart
          </h2>
          <button
            type="button"
            aria-label="Close shopping cart"
            onClick={onClose}
            className="inline-flex size-10 items-center justify-center rounded-full hover:bg-brand/5"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>

        {items.length > 0 ? (
          <>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto">
              {previewItems.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-4 py-4"
                >
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image
                      src={item.image || "/images/product-placeholder.svg"}
                      alt={item.name}
                      fill
                      sizes="64px"
                      unoptimized
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold text-ink">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-ink/55">
                      Qty {item.quantity}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-brand">
                      {item.available
                        ? formatPrice(item.price * item.quantity)
                        : "Unavailable"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {items.length > previewItems.length ? (
              <p className="py-2 text-sm text-ink/55">
                And {items.length - previewItems.length} more{" "}
                {items.length - previewItems.length === 1 ? "item" : "items"}
              </p>
            ) : null}
            <div className="border-t border-ink/10 pt-4">
              <div className="flex justify-between text-sm font-semibold text-brand">
                <span>Subtotal</span>
                <span>{formatPrice(getCartTotal(items))}</span>
              </div>
              <Link
                href="/cart"
                onClick={onClose}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand/90"
              >
                View Cart
              </Link>
            </div>
          </>
        ) : (
          <p className="flex flex-1 items-center justify-center text-sm text-ink/55">
            Your cart is empty.
          </p>
        )}
      </aside>
    </div>
  );
}
