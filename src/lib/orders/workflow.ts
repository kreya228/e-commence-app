import type { OrderStatus, PaymentStatus, RequestReviewStatus } from "@/models/Order";

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export const ALL_PAYMENT_STATUSES: PaymentStatus[] = [
  "PENDING",
  "COLLECTED",
  "REFUNDED",
];

export const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

export const CANCELLABLE_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
];

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getNextWorkflowStatuses(current: OrderStatus): OrderStatus[] {
  return ALLOWED_STATUS_TRANSITIONS[current] ?? [];
}

export function canCancelOrder(status: OrderStatus): boolean {
  return CANCELLABLE_STATUSES.includes(status);
}

export function resolvePaymentStatus(order: {
  paymentStatus?: PaymentStatus;
  status: OrderStatus;
}): PaymentStatus {
  if (order.paymentStatus) {
    return order.paymentStatus;
  }
  if (order.status === "REFUNDED") return "REFUNDED";
  if (order.status === "DELIVERED") return "COLLECTED";
  return "PENDING";
}

export function canCollectCodPayment(order: {
  paymentStatus?: PaymentStatus;
  status: OrderStatus;
}): boolean {
  const effective = resolvePaymentStatus(order);
  return (
    effective === "PENDING" &&
    order.status !== "CANCELLED" &&
    order.status !== "REFUNDED"
  );
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pending",
  COLLECTED: "Collected",
  REFUNDED: "Refunded",
};

export const REQUEST_STATUS_LABELS: Record<RequestReviewStatus, string> = {
  NONE: "None",
  PENDING: "Pending Review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export function getOrderStatusBadgeClass(status: OrderStatus | string): string {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200/80";
    case "CONFIRMED":
      return "bg-teal-50 text-teal-700 border border-teal-200/80";
    case "PROCESSING":
      return "bg-amber-50 text-amber-700 border border-amber-200/80";
    case "SHIPPED":
      return "bg-blue-50 text-blue-700 border border-blue-200/80";
    case "CANCELLED":
    case "REFUNDED":
      return "bg-rose-50 text-rose-700 border border-rose-200/80";
    case "PENDING":
    default:
      return "bg-sand text-ink/75 border border-ink/10";
  }
}

export function getPaymentStatusBadgeClass(status: PaymentStatus | string): string {
  switch (status) {
    case "COLLECTED":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200/80";
    case "REFUNDED":
      return "bg-rose-50 text-rose-700 border border-rose-200/80";
    case "PENDING":
    default:
      return "bg-amber-50 text-amber-700 border border-amber-200/80";
  }
}

export function getRequestStatusBadgeClass(status: RequestReviewStatus | string): string {
  switch (status) {
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200/80";
    case "REJECTED":
      return "bg-rose-50 text-rose-700 border border-rose-200/80";
    case "PENDING":
      return "bg-amber-50 text-amber-700 border border-amber-200/80";
    default:
      return "bg-sand text-ink/60 border border-ink/10";
  }
}
