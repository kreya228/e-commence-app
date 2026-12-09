"use client";

import Link from "next/link";
import { CheckCircle2, Info, X, AlertCircle } from "lucide-react";
import { useToastStore } from "@/lib/stores/toast-store";

export default function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "error"
            ? AlertCircle
            : toast.tone === "info"
              ? Info
              : CheckCircle2;
        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-ink/10 bg-white p-4 shadow-xl"
          >
            <Icon
              size={18}
              className={`mt-0.5 shrink-0 ${
                toast.tone === "error"
                  ? "text-rose-600"
                  : toast.tone === "info"
                    ? "text-brand"
                    : "text-emerald-600"
              }`}
            />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold text-ink">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs text-ink/60">{toast.description}</p>
              ) : null}
              {toast.href && toast.hrefLabel ? (
                <Link
                  href={toast.href}
                  onClick={() => dismiss(toast.id)}
                  className="mt-1.5 inline-block text-xs font-semibold text-brand hover:underline"
                >
                  {toast.hrefLabel} →
                </Link>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-ink/40 hover:bg-paper hover:text-ink"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
