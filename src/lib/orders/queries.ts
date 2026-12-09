import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Order, { type OrderStatus, type PaymentStatus } from "@/models/Order";
import User from "@/models/User";
import {
  ALL_ORDER_STATUSES,
  ALL_PAYMENT_STATUSES,
  resolvePaymentStatus,
} from "@/lib/orders/workflow";

export type AdminOrdersFilterInput = {
  search?: string;
  orderStatus?: string;
  paymentStatus?: string;
  requestFilter?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
  page?: number;
  perPage?: number;
};

export type AdminOrderListRow = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  total: number;
  paymentMethod: "COD";
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  hasPendingCancellation: boolean;
  hasPendingReturn: boolean;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseDateBoundary(value: string | undefined, endOfDay: boolean): Date | null {
  if (!value?.trim()) return null;
  const parsed = new Date(value.trim());
  if (Number.isNaN(parsed.getTime())) return null;
  if (endOfDay) {
    parsed.setUTCHours(23, 59, 59, 999);
  } else {
    parsed.setUTCHours(0, 0, 0, 0);
  }
  return parsed;
}

export async function getAdminOrders(input: AdminOrdersFilterInput) {
  await connectToDatabase();

  const perPage = Math.min(50, Math.max(1, input.perPage ?? 12));
  const page = Math.max(1, Number(input.page) || 1);
  const query: Record<string, unknown> = {};
  const andConditions: Record<string, unknown>[] = [];

  if (input.search?.trim()) {
    const term = input.search.trim();
    const normalizedOrderTerm = term.startsWith("#") ? term.slice(1).trim() : term;
    const regex = new RegExp(escapeRegex(normalizedOrderTerm || term), "i");

    const matchingUsers = await User.find({
      $or: [{ name: regex }, { email: regex }],
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    const searchOr: Record<string, unknown>[] = [
      { orderNumber: regex },
      { "shippingAddress.fullName": regex },
    ];
    if (Types.ObjectId.isValid(term)) {
      searchOr.push({ _id: new Types.ObjectId(term) });
    }
    if (userIds.length > 0) {
      searchOr.push({ user: { $in: userIds } });
    }
    andConditions.push({ $or: searchOr });
  }

  if (
    input.orderStatus &&
    ALL_ORDER_STATUSES.includes(input.orderStatus as OrderStatus)
  ) {
    andConditions.push({ status: input.orderStatus });
  }

  if (
    input.paymentStatus &&
    ALL_PAYMENT_STATUSES.includes(input.paymentStatus as PaymentStatus)
  ) {
    if (input.paymentStatus === "PENDING") {
      andConditions.push({
        $or: [
          { paymentStatus: "PENDING" },
          {
            paymentStatus: { $exists: false },
            status: { $nin: ["DELIVERED", "REFUNDED"] },
          },
        ],
      });
    } else if (input.paymentStatus === "COLLECTED") {
      andConditions.push({
        $or: [
          { paymentStatus: "COLLECTED" },
          { paymentStatus: { $exists: false }, status: "DELIVERED" },
        ],
      });
    } else if (input.paymentStatus === "REFUNDED") {
      andConditions.push({
        $or: [
          { paymentStatus: "REFUNDED" },
          { paymentStatus: { $exists: false }, status: "REFUNDED" },
        ],
      });
    }
  }

  if (input.requestFilter === "CANCELLATION") {
    andConditions.push({ "cancellationRequest.status": "PENDING" });
  } else if (input.requestFilter === "RETURN") {
    andConditions.push({ "returnRequest.status": "PENDING" });
  }

  const fromDate = parseDateBoundary(input.dateFrom, false);
  const toDate = parseDateBoundary(input.dateTo, true);
  if (fromDate || toDate) {
    const createdAtFilter: Record<string, Date> = {};
    if (fromDate) createdAtFilter.$gte = fromDate;
    if (toDate) createdAtFilter.$lte = toDate;
    andConditions.push({ createdAt: createdAtFilter });
  }

  if (andConditions.length === 1) {
    Object.assign(query, andConditions[0]);
  } else if (andConditions.length > 1) {
    query.$and = andConditions;
  }

  const sortOrder: Record<string, 1 | -1> =
    input.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

  const [orders, total, pendingCancellations, pendingReturns] = await Promise.all([
    Order.find(query)
      .sort(sortOrder)
      .skip((page - 1) * perPage)
      .limit(perPage)
      .populate("user", "name email")
      .lean(),
    Order.countDocuments(query),
    Order.countDocuments({ "cancellationRequest.status": "PENDING" }),
    Order.countDocuments({ "returnRequest.status": "PENDING" }),
  ]);

  const rows: AdminOrderListRow[] = orders.map((order) => {
    const populatedUser =
      typeof order.user === "object" && order.user !== null && "email" in order.user
        ? (order.user as { name?: string; email?: string })
        : undefined;

    return {
      id: order._id!.toString(),
      orderNumber: order.orderNumber,
      customerName:
        order.shippingAddress?.fullName || populatedUser?.name || "Customer",
      customerEmail: populatedUser?.email || "—",
      createdAt: order.createdAt ? new Date(order.createdAt).toISOString() : "",
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: resolvePaymentStatus({
        paymentStatus: order.paymentStatus,
        status: order.status,
      }),
      status: order.status,
      hasPendingCancellation: order.cancellationRequest?.status === "PENDING",
      hasPendingReturn: order.returnRequest?.status === "PENDING",
    };
  });

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return {
    rows,
    total,
    page,
    perPage,
    totalPages,
    pendingCancellations,
    pendingReturns,
  };
}

export async function getAdminOrderById(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    return null;
  }

  await connectToDatabase();
  const order = await Order.findById(id)
    .populate("user", "name email")
    .populate("items.product", "images slug")
    .lean();

  if (!order) {
    return null;
  }

  const populatedUser =
    typeof order.user === "object" && order.user !== null && "email" in order.user
      ? (order.user as { _id?: Types.ObjectId; name?: string; email?: string })
      : undefined;

  return {
    id: order._id!.toString(),
    orderNumber: order.orderNumber,
    customer: {
      id: populatedUser?._id?.toString() || "",
      name: populatedUser?.name || order.shippingAddress.fullName || "Customer",
      email: populatedUser?.email || "—",
    },
    shippingAddress: {
      fullName: order.shippingAddress.fullName,
      phone: order.shippingAddress.phone,
      addressLine1: order.shippingAddress.addressLine1,
      addressLine2: order.shippingAddress.addressLine2 || "",
      city: order.shippingAddress.city,
      state: order.shippingAddress.state,
      postalCode: order.shippingAddress.postalCode,
      country: order.shippingAddress.country,
    },
    items: order.items.map((item) => {
      const populatedProduct =
        typeof item.product === "object" &&
        item.product !== null &&
        "images" in item.product
          ? (item.product as { _id?: Types.ObjectId; images?: string[]; slug?: string })
          : undefined;
      return {
        productId: populatedProduct?._id?.toString() || String(item.product),
        productName: item.productName,
        productImage: item.productImage || populatedProduct?.images?.[0] || "",
        variant: item.variant
          ? { name: item.variant.name, value: item.variant.value, sku: item.variant.sku }
          : undefined,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.quantity * item.unitPrice,
      };
    }),
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    discount: order.discount ?? 0,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: resolvePaymentStatus({
      paymentStatus: order.paymentStatus,
      status: order.status,
    }),
    paymentCollectedAt: order.paymentCollectedAt
      ? new Date(order.paymentCollectedAt).toISOString()
      : null,
    status: order.status,
    stockRestored: Boolean(order.stockRestored),
    statusHistory: [...(order.statusHistory ?? [])]
      .sort(
        (a, b) =>
          new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
      )
      .map((entry) => ({
        status: entry.status,
        changedAt: new Date(entry.changedAt).toISOString(),
        note: entry.note || "",
      })),
    cancellationRequest: {
      requested: Boolean(order.cancellationRequest?.requested),
      reason: order.cancellationRequest?.reason || "",
      requestedAt: order.cancellationRequest?.requestedAt
        ? new Date(order.cancellationRequest.requestedAt).toISOString()
        : null,
      status: order.cancellationRequest?.status ?? "NONE",
      reviewedAt: order.cancellationRequest?.reviewedAt
        ? new Date(order.cancellationRequest.reviewedAt).toISOString()
        : null,
      adminNote: order.cancellationRequest?.adminNote || "",
    },
    returnRequest: {
      requested: Boolean(order.returnRequest?.requested),
      reason: order.returnRequest?.reason || "",
      requestedAt: order.returnRequest?.requestedAt
        ? new Date(order.returnRequest.requestedAt).toISOString()
        : null,
      status: order.returnRequest?.status ?? "NONE",
      reviewedAt: order.returnRequest?.reviewedAt
        ? new Date(order.returnRequest.reviewedAt).toISOString()
        : null,
      adminNote: order.returnRequest?.adminNote || "",
    },
    deliveredAt: order.deliveredAt
      ? new Date(order.deliveredAt).toISOString()
      : null,
    createdAt: order.createdAt ? new Date(order.createdAt).toISOString() : "",
    updatedAt: order.updatedAt ? new Date(order.updatedAt).toISOString() : "",
  };
}

export type AdminOrderDetail = NonNullable<
  Awaited<ReturnType<typeof getAdminOrderById>>
>;
