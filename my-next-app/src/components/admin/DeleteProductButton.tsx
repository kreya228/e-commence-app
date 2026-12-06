"use client";

import { useState, useTransition } from "react";
import { deleteAdminProduct } from "@/lib/services/admin-products";

export default function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="font-semibold text-rose-600 hover:underline">
        Delete
      </button>
      {open ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/40 p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Delete {productName}?</h2>
            <p className="mt-2 text-sm text-ink/55">This removes the product from the storefront. Existing order records remain unchanged.</p>
            {message ? <p className="mt-3 text-sm text-rose-600">{message}</p> : null}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-ink/10 px-4 py-2.5 text-sm font-semibold">Cancel</button>
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const result = await deleteAdminProduct(productId);
                    setMessage(result.message);
                    if (result.ok) setOpen(false);
                  })
                }
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {pending ? "Deleting..." : "Delete product"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
