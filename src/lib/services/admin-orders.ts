"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { z } from "zod";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Order, { type OrderStatus } from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import {
  canCancelOrder,
  canCollectCodPayment,
  canTransitionOrderStatus,
  ORDER_STATUS_LABELS,
} from "@/lib/orders/workflow";

export type OrderActionResult = {
  ok: boolean;
  message: string;
};

const statusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
]);

const reviewDecisionSchema = z.enum(["APPROVED", "REJECTED"]);

export async function requireAdminActor(): Promise<{
  adminId: Types.ObjectId;
} | null> {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return null;
  }
  if (!Types.ObjectId.isValid(session.user.id)) {
    return null;
  }

  await connectToDatabase();
  const dbUser = await User.findById(session.user.id).select("_id role").lean();
  if (!dbUser || dbUser.role !== "ADMIN") {
    return null;
  }

  return { adminId: dbUser._id };
}

async function restoreOrderStockOnce(orderId: Types.ObjectId): Promise<boolean> {
  // Atomically claim stock restoration so concurrent requests cannot restore twice.
  const claimedOrder = await Order.findOneAndUpdate(
    { _id: orderId, stockRestored: { $ne: true } },
    { $set: { stockRestored: true } },
    { new: false },
  )
    .select("items")
    .lean();

  if (!claimedOrder) {
    return false;
  }

  for (const item of claimedOrder.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } },
    );

    if (item.variant?.name && item.variant?.value) {
      await Product.updateOne(
        {
          _id: item.product,
          "variants.name": item.variant.name,
          "variants.value": item.variant.value,
        },
        { $inc: { "variants.$.stock": item.quantity } },
      );
    }
  }

  return true;
}

async function recordSaleRevenueOnce(orderId: Types.ObjectId, amount: number) {
  const existingSale = await RevenueEntry.exists({
    order: orderId,
    type: "SALE",
  });
  if (!existingSale) {
    await RevenueEntry.create({
      order: orderId,
      type: "SALE",
      amount,
    });
  }
}

async function recordRefundRevenueOnce(orderId: Types.ObjectId, amount: number) {
  const [hasSale, hasRefund] = await Promise.all([
    RevenueEntry.exists({ order: orderId, type: "SALE" }),
    RevenueEntry.exists({ order: orderId, type: "REFUND" }),
  ]);

  if (hasSale && !hasRefund) {
    await RevenueEntry.create({
      order: orderId,
      type: "REFUND",
      amount,
    });
  }
}

function revalidateOrderPaths(orderId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/revenue");
  revalidatePath("/admin/products");
}

export async function updateOrderStatusAction(input: {
  orderId: string;
  nextStatus: OrderStatus;
  note?: string;
}): Promise<OrderActionResult> {
  const admin = await requireAdminActor();
  if (!admin) {
    return { ok: false, message: "Administrator authorization required." };
  }

  if (!Types.ObjectId.isValid(input.orderId)) {
    return { ok: false, message: "Invalid order identifier." };
  }

  const parsedStatus = statusSchema.safeParse(input.nextStatus);
  if (!parsedStatus.success) {
    return { ok: false, message: "Invalid target order status." };
  }

  const order = await Order.findById(input.orderId);
  if (!order) {
    return { ok: false, message: "Order not found." };
  }

  const nextStatus = parsedStatus.data;
  if (!canTransitionOrderStatus(order.status, nextStatus)) {
    return {
      ok: false,
      message: `Cannot transition order from ${ORDER_STATUS_LABELS[order.status]} to ${ORDER_STATUS_LABELS[nextStatus]}.`,
    };
  }

  const cleanNote = input.note?.trim() || undefined;
  const now = new Date();

  if (nextStatus === "CANCELLED") {
    await restoreOrderStockOnce(order._id!);
    order.stockRestored = true;

    if (order.paymentStatus === "COLLECTED") {
      order.paymentStatus = "REFUNDED";
      await recordRefundRevenueOnce(order._id!, order.total);
    }

    if (
      order.cancellationRequest?.requested &&
      order.cancellationRequest.status === "PENDING"
    ) {
      order.cancellationRequest.status = "APPROVED";
      order.cancellationRequest.reviewedAt = now;
      order.cancellationRequest.reviewedBy = admin.adminId;
      if (cleanNote) {
        order.cancellationRequest.adminNote = cleanNote;
      }
    }
  }

  if (nextStatus === "DELIVERED") {
    order.deliveredAt = now;
  }

  if (nextStatus === "REFUNDED") {
    await restoreOrderStockOnce(order._id!);
    order.stockRestored = true;
    if (order.paymentStatus === "COLLECTED") {
      order.paymentStatus = "REFUNDED";
      await recordRefundRevenueOnce(order._id!, order.total);
    }
  }

  order.status = nextStatus;
  order.statusHistory.push({
    status: nextStatus,
    changedAt: now,
    note: cleanNote,
    changedBy: admin.adminId,
  });

  await order.save();
  revalidateOrderPaths(input.orderId);

  return {
    ok: true,
    message: `Order updated to ${ORDER_STATUS_LABELS[nextStatus]}.`,
  };
}

export async function markCodPaymentCollectedAction(input: {
  orderId: string;
  note?: string;
}): Promise<OrderActionResult> {
  const admin = await requireAdminActor();
  if (!admin) {
    return { ok: false, message: "Administrator authorization required." };
  }

  if (!Types.ObjectId.isValid(input.orderId)) {
    return { ok: false, message: "Invalid order identifier." };
  }

  const order = await Order.findById(input.orderId);
  if (!order) {
    return { ok: false, message: "Order not found." };
  }

  if (!canCollectCodPayment(order)) {
    return {
      ok: false,
      message: "COD payment cannot be collected for this order.",
    };
  }

  const now = new Date();
  order.paymentStatus = "COLLECTED";
  order.paymentCollectedAt = now;
  order.statusHistory.push({
    status: order.status,
    changedAt: now,
    note: input.note?.trim() || "COD payment marked as collected.",
    changedBy: admin.adminId,
  });

  await order.save();
  await recordSaleRevenueOnce(order._id!, order.total);
  revalidateOrderPaths(input.orderId);

  return {
    ok: true,
    message: "COD payment marked as collected and revenue recorded.",
  };
}

export async function reviewCancellationRequestAction(input: {
  orderId: string;
  decision: "APPROVED" | "REJECTED";
  adminNote?: string;
}): Promise<OrderActionResult> {
  const admin = await requireAdminActor();
  if (!admin) {
    return { ok: false, message: "Administrator authorization required." };
  }

  if (!Types.ObjectId.isValid(input.orderId)) {
    return { ok: false, message: "Invalid order identifier." };
  }

  const parsedDecision = reviewDecisionSchema.safeParse(input.decision);
  if (!parsedDecision.success) {
    return { ok: false, message: "Invalid cancellation review decision." };
  }

  const order = await Order.findById(input.orderId);
  if (!order) {
    return { ok: false, message: "Order not found." };
  }

  if (
    !order.cancellationRequest?.requested ||
    order.cancellationRequest.status !== "PENDING"
  ) {
    return {
      ok: false,
      message: "No pending cancellation request exists for this order.",
    };
  }

  const now = new Date();
  const decision = parsedDecision.data;
  const cleanNote = input.adminNote?.trim() || undefined;

  if (decision === "APPROVED") {
    if (!canCancelOrder(order.status)) {
      return {
        ok: false,
        message: `Order in ${ORDER_STATUS_LABELS[order.status]} status is no longer eligible for cancellation.`,
      };
    }

    await restoreOrderStockOnce(order._id!);
    order.stockRestored = true;

    if (order.paymentStatus === "COLLECTED") {
      order.paymentStatus = "REFUNDED";
      await recordRefundRevenueOnce(order._id!, order.total);
    }

    order.cancellationRequest.status = "APPROVED";
    order.cancellationRequest.reviewedAt = now;
    order.cancellationRequest.reviewedBy = admin.adminId;
    order.cancellationRequest.adminNote = cleanNote;

    order.status = "CANCELLED";
    order.statusHistory.push({
      status: "CANCELLED",
      changedAt: now,
      note: cleanNote
        ? `Cancellation approved: ${cleanNote}`
        : "Cancellation request approved by admin.",
      changedBy: admin.adminId,
    });
  } else {
    order.cancellationRequest.status = "REJECTED";
    order.cancellationRequest.reviewedAt = now;
    order.cancellationRequest.reviewedBy = admin.adminId;
    order.cancellationRequest.adminNote = cleanNote;

    order.statusHistory.push({
      status: order.status,
      changedAt: now,
      note: cleanNote
        ? `Cancellation rejected: ${cleanNote}`
        : "Cancellation request rejected by admin.",
      changedBy: admin.adminId,
    });
  }

  await order.save();
  revalidateOrderPaths(input.orderId);

  return {
    ok: true,
    message:
      decision === "APPROVED"
        ? "Cancellation request approved and stock restored."
        : "Cancellation request rejected.",
  };
}

export async function reviewReturnRequestAction(input: {
  orderId: string;
  decision: "APPROVED" | "REJECTED";
  adminNote?: string;
}): Promise<OrderActionResult> {
  const admin = await requireAdminActor();
  if (!admin) {
    return { ok: false, message: "Administrator authorization required." };
  }

  if (!Types.ObjectId.isValid(input.orderId)) {
    return { ok: false, message: "Invalid order identifier." };
  }

  const parsedDecision = reviewDecisionSchema.safeParse(input.decision);
  if (!parsedDecision.success) {
    return { ok: false, message: "Invalid return review decision." };
  }

  const order = await Order.findById(input.orderId);
  if (!order) {
    return { ok: false, message: "Order not found." };
  }

  if (
    !order.returnRequest?.requested ||
    order.returnRequest.status !== "PENDING"
  ) {
    return {
      ok: false,
      message: "No pending return request exists for this order.",
    };
  }

  if (order.status !== "DELIVERED") {
    return {
      ok: false,
      message: "Return requests can only be reviewed for delivered orders.",
    };
  }

  const now = new Date();
  const decision = parsedDecision.data;
  const cleanNote = input.adminNote?.trim() || undefined;

  order.returnRequest.status = decision;
  order.returnRequest.reviewedAt = now;
  order.returnRequest.reviewedBy = admin.adminId;
  order.returnRequest.adminNote = cleanNote;

  if (decision === "APPROVED") {
    await restoreOrderStockOnce(order._id!);
    order.stockRestored = true;

    if (order.paymentStatus === "COLLECTED") {
      order.paymentStatus = "REFUNDED";
      await recordRefundRevenueOnce(order._id!, order.total);
    }

    order.status = "REFUNDED";
    order.statusHistory.push({
      status: "REFUNDED",
      changedAt: now,
      note: cleanNote
        ? `Return approved: ${cleanNote}`
        : "Return request approved and order refunded.",
      changedBy: admin.adminId,
    });
  } else {
    order.statusHistory.push({
      status: order.status,
      changedAt: now,
      note: cleanNote
        ? `Return rejected: ${cleanNote}`
        : "Return request rejected by admin.",
      changedBy: admin.adminId,
    });
  }

  await order.save();
  revalidateOrderPaths(input.orderId);

  return {
    ok: true,
    message:
      decision === "APPROVED"
        ? "Return request approved, stock restored, and order refunded."
        : "Return request rejected.",
  };
}
