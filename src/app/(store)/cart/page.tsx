"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import CartItem from "@/components/cart/CartItem";
import CartSummary from "@/components/cart/CartSummary";
import Container from "@/components/ui/Container";
import { validateCartAvailability } from "@/lib/cart-availability";
import { useCartStore } from "@/lib/stores/cart-store";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const [isCheckingStock, setIsCheckingStock] = useState(false);
  const [stockVerified, setStockVerified] = useState(false);
  const [stockError, setStockError] = useState("");
  const initialCheckStarted = useRef(false);

  useEffect(() => {
    if (!hasHydrated || initialCheckStarted.current) return;
    initialCheckStarted.current = true;

    const savedItems = useCartStore.getState().items;
    if (savedItems.length === 0) {
      window.queueMicrotask(() => setStockVerified(true));
      return;
    }

    let cancelled = false;
    window.queueMicrotask(() => setIsCheckingStock(true));
    void validateCartAvailability(
      savedItems.map(({ productId, quantity }) => ({ productId, quantity })),
    )
      .then((results) => {
        if (cancelled) return;
        const store = useCartStore.getState();
        for (const result of results) {
          if (result.status === "unavailable") {
            if (result.item) {
              store.replaceItem(result.item);
            } else {
              store.markUnavailable(result.productId);
            }
          } else {
            store.replaceItem(result.item);
          }
        }
        const limitedItems = results.filter(
          (result) => result.status === "quantity_exceeds_stock",
        );
        if (limitedItems.length > 0) {
          setStockError(
            "Some quantities were adjusted to match current stock.",
          );
        }
        setStockVerified(true);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setStockError(
          error instanceof Error
            ? error.message
            : "Current stock could not be verified.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsCheckingStock(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated]);

  return (
    <main className="min-h-[65vh] py-10 sm:py-14">
      <Container>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">
          Your selection
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
          Shopping cart
        </h1>

        {!hasHydrated ? (
          <div
            role="status"
            className="mt-8 h-40 animate-pulse rounded-3xl bg-sand"
          />
        ) : items.length === 0 ? (
          <section className="mt-8 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-ink/15 bg-white/70 px-6 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-accent/60 text-brand">
              <ShoppingBag aria-hidden="true" size={24} />
            </span>
            <h2 className="mt-4 text-xl font-semibold text-brand">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-ink/55">
              Find something you love and it will appear here.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand/90"
            >
              Continue Shopping
            </Link>
          </section>
        ) : (
          <>
            {isCheckingStock ? (
              <p className="mt-4 text-sm text-ink/55" role="status">
                Checking current product availability…
              </p>
            ) : null}
            {stockError ? (
              <p
                className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
                role="status"
              >
                {stockError}
              </p>
            ) : null}
            <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
              <section aria-label="Cart items" className="grid gap-3">
                {items.map((item) => (
                  <CartItem key={item.productId} item={item} />
                ))}
              </section>
              <CartSummary
                items={items}
                isVerified={stockVerified && !isCheckingStock}
              />
            </div>
          </>
        )}
      </Container>
    </main>
  );
}
