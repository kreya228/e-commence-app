import type { CartLineItem } from "@/lib/stores/cart-store";

export interface CartAvailabilityRequestItem {
  productId: string;
  quantity: number;
}

export type CartAvailabilityResult =
  | {
      status: "available";
      item: CartLineItem;
    }
  | {
      status: "quantity_exceeds_stock";
      item: CartLineItem;
      error: string;
    }
  | {
      status: "unavailable";
      productId: string;
      item?: CartLineItem;
      error: string;
    };

export async function validateCartAvailability(
  items: CartAvailabilityRequestItem[],
): Promise<CartAvailabilityResult[]> {
  const response = await fetch("/api/cart/availability", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });

  const payload = (await response.json().catch(() => null)) as
    | { error?: string; results?: CartAvailabilityResult[] }
    | null;

  if (!response.ok) {
    throw new Error(payload?.error ?? "Could not verify product availability.");
  }
  if (!Array.isArray(payload?.results)) {
    throw new Error("The stock verification response was invalid.");
  }

  return payload.results;
}
