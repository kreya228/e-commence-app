import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Review from "@/models/Review";
import User from "@/models/User";

export type AdminCustomersFilterInput = {
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
  page?: number;
  perPage?: number;
};

export type AdminCustomerRow = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  totalOrders: number;
  totalSpending: number;
  latestOrderDate: string | null;
  accountStatus: "Active";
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

export async function getAdminCustomers(input: AdminCustomersFilterInput) {
  await connectToDatabase();

  const perPage = Math.min(50, Math.max(1, input.perPage ?? 12));
  const page = Math.max(1, Number(input.page) || 1);

  const matchStage: Record<string, unknown> = { role: "USER" };
  if (input.search?.trim()) {
    const regex = new RegExp(escapeRegex(input.search.trim()), "i");
    matchStage.$or = [{ name: regex }, { email: regex }];
  }

  const fromDate = parseDateBoundary(input.dateFrom, false);
  const toDate = parseDateBoundary(input.dateTo, true);
  if (fromDate || toDate) {
    const createdAtFilter: Record<string, Date> = {};
    if (fromDate) createdAtFilter.$gte = fromDate;
    if (toDate) createdAtFilter.$lte = toDate;
    matchStage.createdAt = createdAtFilter;
  }

  const sortStage: Record<string, 1 | -1> =
    input.sort === "oldest"
      ? { createdAt: 1 }
      : input.sort === "orders-desc"
        ? { totalOrders: -1, createdAt: -1 }
        : input.sort === "spending-desc"
          ? { totalSpending: -1, createdAt: -1 }
          : { createdAt: -1 };

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [aggregated, total, totalCustomers, newCustomers, customersWithOrdersAgg] =
    await Promise.all([
      User.aggregate<{
        _id: Types.ObjectId;
        name: string;
        email: string;
        createdAt?: Date;
        totalOrders: number;
        totalSpending: number;
        latestOrderDate?: Date | null;
      }>([
        { $match: matchStage },
        {
          $lookup: {
            from: "orders",
            let: { userId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$user", "$$userId"] },
                  status: { $nin: ["CANCELLED", "REFUNDED"] },
                },
              },
              {
                $group: {
                  _id: null,
                  totalOrders: { $sum: 1 },
                  totalSpending: { $sum: "$total" },
                  latestOrderDate: { $max: "$createdAt" },
                },
              },
            ],
            as: "orderStats",
          },
        },
        {
          $addFields: {
            totalOrders: {
              $ifNull: [{ $arrayElemAt: ["$orderStats.totalOrders", 0] }, 0],
            },
            totalSpending: {
              $ifNull: [{ $arrayElemAt: ["$orderStats.totalSpending", 0] }, 0],
            },
            latestOrderDate: {
              $ifNull: [
                { $arrayElemAt: ["$orderStats.latestOrderDate", 0] },
                null,
              ],
            },
          },
        },
        {
          $project: {
            password: 0,
            orderStats: 0,
          },
        },
        { $sort: sortStage },
        { $skip: (page - 1) * perPage },
        { $limit: perPage },
      ]),
      User.countDocuments(matchStage),
      User.countDocuments({ role: "USER" }),
      User.countDocuments({ role: "USER", createdAt: { $gte: thirtyDaysAgo } }),
      Order.distinct("user", { status: { $nin: ["CANCELLED", "REFUNDED"] } }),
    ]);

  const rows: AdminCustomerRow[] = aggregated.map((customer) => ({
    id: customer._id.toString(),
    name: customer.name,
    email: customer.email,
    createdAt: customer.createdAt ? new Date(customer.createdAt).toISOString() : "",
    totalOrders: customer.totalOrders,
    totalSpending: customer.totalSpending,
    latestOrderDate: customer.latestOrderDate
      ? new Date(customer.latestOrderDate).toISOString()
      : null,
    accountStatus: "Active",
  }));

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return {
    rows,
    total,
    page,
    totalPages,
    stats: {
      totalCustomers,
      newCustomers,
      customersWithOrders: customersWithOrdersAgg.length,
    },
  };
}

export async function getAdminCustomerById(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    return null;
  }

  await connectToDatabase();

  const customer = await User.findById(id)
    .select("name email role image createdAt updatedAt")
    .lean();

  if (!customer) {
    return null;
  }

  const [orders, reviews] = await Promise.all([
    Order.find({ user: customer._id })
      .sort({ createdAt: -1 })
      .select("orderNumber total status paymentMethod paymentStatus createdAt items")
      .lean(),
    Review.find({ user: customer._id })
      .sort({ createdAt: -1 })
      .populate("product", "name images")
      .lean(),
  ]);

  const validOrders = orders.filter(
    (order) => order.status !== "CANCELLED" && order.status !== "REFUNDED",
  );
  const totalOrders = orders.length;
  const totalSpending = validOrders.reduce((sum, order) => sum + order.total, 0);

  return {
    customer: {
      id: customer._id.toString(),
      name: customer.name,
      email: customer.email,
      role: customer.role,
      accountStatus: "Active" as const,
      createdAt: customer.createdAt
        ? new Date(customer.createdAt).toISOString()
        : "",
    },
    stats: {
      totalOrders,
      totalSpending,
      recentOrderCount: orders.slice(0, 5).length,
      reviewCount: reviews.length,
    },
    orders: orders.map((order) => ({
      id: order._id!.toString(),
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus ?? "PENDING",
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      createdAt: order.createdAt ? new Date(order.createdAt).toISOString() : "",
    })),
    reviews: reviews.map((review) => {
      const product =
        typeof review.product === "object" &&
        review.product !== null &&
        "name" in review.product
          ? (review.product as { _id?: Types.ObjectId; name?: string; images?: string[] })
          : undefined;
      return {
        id: review._id!.toString(),
        productId: product?._id?.toString() || String(review.product),
        productName: product?.name || "Product",
        productImage: product?.images?.[0] || "",
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt
          ? new Date(review.createdAt).toISOString()
          : "",
      };
    }),
  };
}
