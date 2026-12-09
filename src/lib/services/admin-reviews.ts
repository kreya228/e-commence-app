"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminActor } from "@/lib/services/admin-orders";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";
import User from "@/models/User";

export type AdminReviewsFilterInput = {
  search?: string;
  rating?: string;
  productId?: string;
  page?: number;
  perPage?: number;
};

export type AdminReviewRow = {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  productImage: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getAdminReviews(input: AdminReviewsFilterInput) {
  await connectToDatabase();

  const perPage = Math.min(50, Math.max(1, input.perPage ?? 12));
  const page = Math.max(1, Number(input.page) || 1);

  const query: Record<string, unknown> = {};
  const andConditions: Record<string, unknown>[] = [];

  if (input.rating && /^[1-5]$/.test(input.rating)) {
    andConditions.push({ rating: Number(input.rating) });
  }

  if (input.productId && Types.ObjectId.isValid(input.productId)) {
    andConditions.push({ product: new Types.ObjectId(input.productId) });
  }

  if (input.search?.trim()) {
    const regex = new RegExp(escapeRegex(input.search.trim()), "i");
    const [matchingUsers, matchingProducts] = await Promise.all([
      User.find({ $or: [{ name: regex }, { email: regex }] })
        .select("_id")
        .lean(),
      Product.find({ name: regex }).select("_id").lean(),
    ]);

    const searchOr: Record<string, unknown>[] = [{ comment: regex }];
    if (matchingUsers.length > 0) {
      searchOr.push({ user: { $in: matchingUsers.map((u) => u._id) } });
    }
    if (matchingProducts.length > 0) {
      searchOr.push({ product: { $in: matchingProducts.map((p) => p._id) } });
    }
    andConditions.push({ $or: searchOr });
  }

  if (andConditions.length === 1) {
    Object.assign(query, andConditions[0]);
  } else if (andConditions.length > 1) {
    query.$and = andConditions;
  }

  const [reviews, total, productsList, statsAgg] = await Promise.all([
    Review.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .populate("user", "name email")
      .populate("product", "name images")
      .lean(),
    Review.countDocuments(query),
    Product.find({ isActive: true }).select("_id name").sort({ name: 1 }).lean(),
    Review.aggregate<{ _id: number; count: number }>([
      { $group: { _id: "$rating", count: { $sum: 1 } } },
    ]),
  ]);

  // Batch check verified purchases for the current page of reviews
  const userIds = reviews
    .map((r) =>
      typeof r.user === "object" && r.user && "_id" in r.user
        ? (r.user as { _id: Types.ObjectId })._id
        : (r.user as Types.ObjectId),
    )
    .filter(Boolean);

  const deliveredOrders =
    userIds.length > 0
      ? await Order.find({
          user: { $in: userIds },
          status: "DELIVERED",
        })
          .select("user items.product")
          .lean()
      : [];

  const verifiedPairs = new Set<string>();
  for (const order of deliveredOrders) {
    for (const item of order.items) {
      verifiedPairs.add(`${order.user.toString()}:${item.product.toString()}`);
    }
  }

  const rows: AdminReviewRow[] = reviews.map((review) => {
    const userObj =
      typeof review.user === "object" && review.user !== null && "name" in review.user
        ? (review.user as { _id?: Types.ObjectId; name?: string; email?: string })
        : undefined;
    const productObj =
      typeof review.product === "object" &&
      review.product !== null &&
      "name" in review.product
        ? (review.product as { _id?: Types.ObjectId; name?: string; images?: string[] })
        : undefined;

    const customerId = userObj?._id?.toString() || String(review.user);
    const productId = productObj?._id?.toString() || String(review.product);

    return {
      id: review._id!.toString(),
      customerId,
      customerName: userObj?.name || "Customer",
      customerEmail: userObj?.email || "—",
      productId,
      productName: productObj?.name || "Product",
      productImage: productObj?.images?.[0] || "",
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt
        ? new Date(review.createdAt).toISOString()
        : "",
      verifiedPurchase: verifiedPairs.has(`${customerId}:${productId}`),
    };
  });

  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };
  let totalAllReviews = 0;
  let weightedSum = 0;
  for (const row of statsAgg) {
    const ratingKey = row._id as 1 | 2 | 3 | 4 | 5;
    if (ratingKey >= 1 && ratingKey <= 5) {
      distribution[ratingKey] = row.count;
      totalAllReviews += row.count;
      weightedSum += ratingKey * row.count;
    }
  }

  const averageRating =
    totalAllReviews > 0 ? Number((weightedSum / totalAllReviews).toFixed(2)) : 0;

  return {
    rows,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
    products: productsList.map((p) => ({
      id: p._id!.toString(),
      name: p.name,
    })),
    stats: {
      totalReviews: totalAllReviews,
      averageRating,
      distribution,
    },
  };
}

export async function deleteAdminReviewAction(reviewId: string): Promise<{
  ok: boolean;
  message: string;
}> {
  const admin = await requireAdminActor();
  if (!admin) {
    return { ok: false, message: "Administrator authorization required." };
  }

  if (!Types.ObjectId.isValid(reviewId)) {
    return { ok: false, message: "Invalid review identifier." };
  }

  const deleted = await Review.findByIdAndDelete(reviewId).lean();
  if (!deleted) {
    return { ok: false, message: "Review not found." };
  }

  const summary = await Review.aggregate<{
    averageRating: number;
    totalReviews: number;
  }>([
    { $match: { product: deleted.product } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  await Product.findByIdAndUpdate(deleted.product, {
    $set: {
      rating: summary[0]?.averageRating ?? 0,
      numReviews: summary[0]?.totalReviews ?? 0,
    },
  });

  revalidatePath("/admin/reviews");
  revalidatePath("/products");
  revalidatePath(`/products/${deleted.product.toString()}`);

  return { ok: true, message: "Review deleted and product rating updated." };
}
