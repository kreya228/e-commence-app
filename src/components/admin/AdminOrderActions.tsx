"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CircleDollarSign,
  Ban,
  RotateCcw,
  Truck,
  Cog,
  AlertTriangle,
} from "lucide-react";
import type { OrderStatus } from "@/models/Order";
import type { AdminOrderDetail } from "@/lib/orders/queries";
import {
  canCancelOrder,
  canCollectCodPayment,
  getNextWorkflowStatuses,
  getRequestStatusBadgeClass,
  ORDER_STATUS_LABELS,
  REQUEST_STATUS_LABELS,
} from "@/lib/orders/workflow";
import {
  markCodPaymentCollectedAction,
  reviewCancellationRequestAction,
  reviewReturnRequestAction,
  updateOrderStatusAction,
} from "@/lib/services/admin-orders";

type PendingDialog =
  | {
      kind: "status";
      nextStatus: OrderStatus;
      title: string;
      description: string;
      confirmLabel: string;
      tone: "brand" | "danger";
    }
  | {
      kind: "collectPayment";
      title: string;
      description: string;
      confirmLabel: string;
      tone: "brand";
    }
  | {
      kind: "cancellationReview";
      decision: "APPROVED" | "REJECTED";
      title: string;
      description: string;
      confirmLabel: string;
      tone: "brand" | "danger";
    }
  | {
      kind: "returnReview";
      decision: "APPROVED" | "REJECTED";
      title: string;
      description: string;
      confirmLabel: string;
      tone: "brand" | "danger";
    };

function getPrimaryActionMeta(nextStatus: OrderStatus) {
  switch (nextStatus) {
    case "CONFIRMED":
      return {
        label: "Confirm Order",
        icon: CheckCircle2,
        description:
          "Confirm this pending order so it can move into fulfillment.",
      };
    case "PROCESSING":
      return {
        label: "Start Processing",
        icon: Cog,
        description: "Mark this order as actively being packed and prepared.",
      };
    case "SHIPPED":
      return {
        label: "Mark as Shipped",
        icon: Truck,
        description:
          "Mark this order as handed over for delivery. Once shipped, direct cancellation is disabled.",
      };
    case "DELIVERED":
      return {
        label: "Mark as Delivered",
        icon: CheckCircle2,
        description:
          "Mark this order as delivered to the customer. COD payment can be recorded separately when collected.",
      };
    default:
      return {
        label: `Set ${ORDER_STATUS_LABELS[nextStatus]}`,
        icon: CheckCircle2,
        description: `Transition order status to ${ORDER_STATUS_LABELS[nextStatus]}.`,
      };
  }
}

export default function AdminOrderActions({
  order,
}: {
  order: AdminOrderDetail;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [dialog, setDialog] = useState<PendingDialog | null>(null);

  const nextStatuses = getNextWorkflowStatuses(order.status).filter(
    (s) => s !== "CANCELLED" && s !== "REFUNDED",
  );
  const showCancelButton = canCancelOrder(order.status);
  const showCollectPayment = canCollectCodPayment({
    paymentStatus: order.paymentStatus,
    status: order.status,
  });

  const hasCancellationRequest =
    order.cancellationRequest.requested ||
    order.cancellationRequest.status !== "NONE";
  const hasReturnRequest =
    order.returnRequest.requested || order.returnRequest.status !== "NONE";

  function executeConfirmedAction() {
    if (!dialog) return;
    const activeDialog = dialog;

    startTransition(async () => {
      let result: { ok: boolean; message: string };

      if (activeDialog.kind === "status") {
        result = await updateOrderStatusAction({
          orderId: order.id,
          nextStatus: activeDialog.nextStatus,
          note,
        });
      } else if (activeDialog.kind === "collectPayment") {
        result = await markCodPaymentCollectedAction({
          orderId: order.id,
          note,
        });
      } else if (activeDialog.kind === "cancellationReview") {
        result = await reviewCancellationRequestAction({
          orderId: order.id,
          decision: activeDialog.decision,
          adminNote: note,
        });
      } else {
        result = await reviewReturnRequestAction({
          orderId: order.id,
          decision: activeDialog.decision,
          adminNote: note,
        });
      }

      setFeedback(result);
      setDialog(null);
      if (result.ok) {
        setNote("");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      {/* Order Workflow & Payment Actions */}
      <section className="rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="text-base font-semibold text-ink">
          Order Workflow &amp; Payment Actions
        </h2>
        <p className="mt-1 text-xs text-ink/55">
          All status transitions and payment updates are validated on the server.
        </p>

        <div className="mt-4">
          <label
            htmlFor="admin-order-note"
            className="block text-xs font-semibold uppercase tracking-wider text-ink/50"
          >
            Admin Note (optional)
          </label>
          <input
            id="admin-order-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note for the order timeline..."
            disabled={isPending}
            className="mt-1.5 w-full rounded-xl border border-ink/10 px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {nextStatuses.map((nextStatus) => {
            const meta = getPrimaryActionMeta(nextStatus);
            const Icon = meta.icon;
            return (
              <button
                key={nextStatus}
                type="button"
                disabled={isPending}
                onClick={() =>
                  setDialog({
                    kind: "status",
                    nextStatus,
                    title: `${meta.label}?`,
                    description: meta.description,
                    confirmLabel: meta.label,
                    tone: "brand",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand/90 disabled:opacity-60"
              >
                <Icon size={16} />
                {meta.label}
              </button>
            );
          })}

          {showCollectPayment ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                setDialog({
                  kind: "collectPayment",
                  title: "Mark COD Payment Collected?",
                  description: `Record $${order.total.toFixed(2)} as collected Cash on Delivery revenue for order #${order.orderNumber}.`,
                  confirmLabel: "Confirm Payment Collected",
                  tone: "brand",
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              <CircleDollarSign size={16} />
              Mark COD Payment Collected
            </button>
          ) : null}

          {showCancelButton ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                setDialog({
                  kind: "status",
                  nextStatus: "CANCELLED",
                  title: `Cancel Order #${order.orderNumber}?`,
                  description: order.stockRestored
                    ? "This will cancel the order and preserve order history."
                    : "This will cancel the order, restore product stock once, and preserve order history.",
                  confirmLabel: "Cancel Order",
                  tone: "danger",
                })
              }
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
            >
              <Ban size={16} />
              Cancel Order
            </button>
          ) : null}
        </div>

        {nextStatuses.length === 0 && !showCancelButton && !showCollectPayment ? (
          <p className="mt-4 text-xs text-ink/50">
            No further workflow or payment actions are available for this order.
          </p>
        ) : null}
      </section>

      {/* Cancellation Request Management */}
      {hasCancellationRequest ? (
        <section className="rounded-2xl border border-ink/10 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Ban size={18} className="text-rose-600" />
              <h2 className="text-base font-semibold text-ink">
                Cancellation Request
              </h2>
            </div>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getRequestStatusBadgeClass(
                order.cancellationRequest.status,
              )}`}
            >
              {REQUEST_STATUS_LABELS[order.cancellationRequest.status]}
            </span>
          </div>

          <div className="mt-3 space-y-2 text-sm text-ink/75">
            <p>
              <span className="font-semibold text-ink">Reason:</span>{" "}
              {order.cancellationRequest.reason || "No reason provided."}
            </p>
            {order.cancellationRequest.requestedAt ? (
              <p className="text-xs text-ink/50">
                Requested on{" "}
                {new Date(order.cancellationRequest.requestedAt).toLocaleString()}
              </p>
            ) : null}
            {order.cancellationRequest.adminNote ? (
              <p className="text-xs text-ink/60">
                <span className="font-semibold">Admin note:</span>{" "}
                {order.cancellationRequest.adminNote}
              </p>
            ) : null}
          </div>

          {order.cancellationRequest.status === "PENDING" ? (
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  setDialog({
                    kind: "cancellationReview",
                    decision: "APPROVED",
                    title: "Approve Cancellation Request?",
                    description:
                      "Approving will cancel the order and restore product stock once.",
                    confirmLabel: "Approve Cancellation",
                    tone: "danger",
                  })
                }
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                Approve Cancellation
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  setDialog({
                    kind: "cancellationReview",
                    decision: "REJECTED",
                    title: "Reject Cancellation Request?",
                    description:
                      "Rejecting keeps the order active in its current workflow status.",
                    confirmLabel: "Reject Request",
                    tone: "brand",
                  })
                }
                className="rounded-xl border border-ink/15 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-paper disabled:opacity-60"
              >
                Reject Request
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Return Request Management */}
      {hasReturnRequest ? (
        <section className="rounded-2xl border border-ink/10 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <RotateCcw size={18} className="text-amber-600" />
              <h2 className="text-base font-semibold text-ink">
                Return Request
              </h2>
            </div>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getRequestStatusBadgeClass(
                order.returnRequest.status,
              )}`}
            >
              {REQUEST_STATUS_LABELS[order.returnRequest.status]}
            </span>
          </div>

          <div className="mt-3 space-y-2 text-sm text-ink/75">
            <p>
              <span className="font-semibold text-ink">Return Reason:</span>{" "}
              {order.returnRequest.reason || "No reason provided."}
            </p>
            {order.returnRequest.requestedAt ? (
              <p className="text-xs text-ink/50">
                Requested on{" "}
                {new Date(order.returnRequest.requestedAt).toLocaleString()}
              </p>
            ) : null}
            {order.returnRequest.adminNote ? (
              <p className="text-xs text-ink/60">
                <span className="font-semibold">Admin note:</span>{" "}
                {order.returnRequest.adminNote}
              </p>
            ) : null}
          </div>

          {order.returnRequest.status === "PENDING" ? (
            order.status === "DELIVERED" ? (
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    setDialog({
                      kind: "returnReview",
                      decision: "APPROVED",
                      title: "Approve Return Request?",
                      description:
                        "Approving will mark the order as Refunded, restore product stock once, and record a refund revenue entry if payment was collected.",
                      confirmLabel: "Approve Return",
                      tone: "danger",
                    })
                  }
                  className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                >
                  Approve Return
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    setDialog({
                      kind: "returnReview",
                      decision: "REJECTED",
                      title: "Reject Return Request?",
                      description:
                        "Rejecting will close the return request and keep the order Delivered.",
                      confirmLabel: "Reject Return",
                      tone: "brand",
                    })
                  }
                  className="rounded-xl border border-ink/15 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-paper disabled:opacity-60"
                >
                  Reject Return
                </button>
              </div>
            ) : (
              <p className="mt-3 text-xs text-amber-700">
                Return requests can only be reviewed once the order is Delivered.
              </p>
            )
          ) : null}
        </section>
      ) : null}

      {/* Confirmation Dialog */}
      {dialog ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-action-dialog-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <div
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                  dialog.tone === "danger"
                    ? "bg-rose-50 text-rose-600"
                    : "bg-brand/10 text-brand"
                }`}
              >
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3
                  id="order-action-dialog-title"
                  className="text-lg font-semibold text-ink"
                >
                  {dialog.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink/60">
                  {dialog.description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setDialog(null)}
                className="rounded-xl border border-ink/10 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-paper disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={executeConfirmedAction}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
                  dialog.tone === "danger"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-brand hover:bg-brand/90"
                }`}
              >
                {isPending ? "Updating..." : dialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
