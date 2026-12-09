"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteAdminReviewAction } from "@/lib/services/admin-reviews";

export default function DeleteReviewButton({
  reviewId,
  productName,
}: {
  reviewId: string;
  productName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
      >
        <Trash2 size={13} />
        Delete
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 text-left shadow-xl"
          >
            <h2 className="text-lg font-semibold text-ink">
              Delete this review?
            </h2>
            <p className="mt-2 text-sm text-ink/60">
              This permanently removes the review for{" "}
              <span className="font-semibold text-ink">{productName}</span> and
              recalculates the product rating.
            </p>
            {message ? (
              <p className="mt-3 text-sm text-rose-600">{message}</p>
            ) : null}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="rounded-xl border border-ink/10 px-4 py-2 text-sm font-semibold text-ink hover:bg-paper"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const result = await deleteAdminReviewAction(reviewId);
                    setMessage(result.message);
                    if (result.ok) {
                      setOpen(false);
                      router.refresh();
                    }
                  })
                }
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {pending ? "Deleting..." : "Delete Review"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
