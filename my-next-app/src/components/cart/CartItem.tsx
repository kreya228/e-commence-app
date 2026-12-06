"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { validateCartAvailability } from "@/lib/cart-availability";
import type { CartLineItem } from "@/lib/stores/cart-store";
import { useCartStore } from "@/lib/stores/cart-store";

interface CartItemProps {
  item: CartLineItem;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function CartItem({ item }: CartItemProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");

  async function changeQuantity(quantity: number) {
    setIsUpdating(true);
    setMessage("");
    try {
      const [result] = await validateCartAvailability([
        { productId: item.productId, quantity },
      ]);
      if (result.status === "unavailable") {
        if (result.item) {
          useCartStore.getState().replaceItem(result.item);
        } else {
          useCartStore.getState().markUnavailable(item.productId);
        }
        setMessage(result.error);
        return;
      }

      useCartStore.getState().replaceItem(result.item);
      if (result.status === "quantity_exceeds_stock") {
        setMessage(result.error);
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not verify the latest stock.",
      );
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <article className="grid gap-4 rounded-2xl border border-ink/5 bg-white p-4 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:p-5">
      <Link
        href={`/products/${item.productId}`}
        className="relative aspect-square w-full overflow-hidden rounded-xl bg-sand sm:w-28"
        aria-label={`View ${item.name}`}
      >
        <Image
          src={item.image || "/images/product-placeholder.svg"}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 100vw, 112px"
          unoptimized
          className="object-contain p-2"
        />
      </Link>

      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-ink/45">
          {item.category}
        </p>
        <Link
          href={`/products/${item.productId}`}
          className="mt-1 block text-lg font-semibold text-brand hover:underline"
        >
          {item.name}
        </Link>
        {item.brand ? (
          <p className="mt-1 text-sm text-ink/55">{item.brand}</p>
        ) : null}
        <p className="mt-2 text-sm font-medium text-ink">
          {formatPrice(item.price)} each
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="inline-flex h-10 items-center overflow-hidden rounded-xl border border-ink/10">
            <button
              type="button"
              aria-label={`Decrease ${item.name} quantity`}
              disabled={!item.available || isUpdating || item.quantity <= 1}
              onClick={() => void changeQuantity(item.quantity - 1)}
              className="flex size-10 items-center justify-center hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus aria-hidden="true" size={15} />
            </button>
            <span className="min-w-10 text-center text-sm font-semibold">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label={`Increase ${item.name} quantity`}
              disabled={
                !item.available || isUpdating || item.quantity >= item.stock
              }
              onClick={() => void changeQuantity(item.quantity + 1)}
              className="flex size-10 items-center justify-center hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus aria-hidden="true" size={15} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => useCartStore.getState().removeItem(item.productId)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
          >
            <Trash2 aria-hidden="true" size={15} />
            Remove
          </button>
        </div>
        {!item.available ? (
          <p className="mt-2 text-sm font-medium text-rose-700">
            Unavailable — remove this item to continue.
          </p>
        ) : null}
        {message ? (
          <p className="mt-2 text-sm text-amber-800" role="status">
            {message}
          </p>
        ) : null}
      </div>

      <p className="text-right text-base font-semibold text-brand sm:self-start">
        {item.available
          ? formatPrice(item.price * item.quantity)
          : "Unavailable"}
      </p>
    </article>
  );
}
