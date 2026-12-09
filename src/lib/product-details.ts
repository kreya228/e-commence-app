import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Product, { type IProduct } from "@/models/Product";
import Review from "@/models/Review";
import User from "@/models/User";

export interface ProductReviewData {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductDetailsData {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  category: string;
  subCategory?: string;
  brand?: string;
  images: string[];
  variants: IProduct["variants"];
  rating: number;
  numReviews: number;
  relatedProducts: Array<{
    id: string;
    name: string;
    category: string;
    brand: string;
    price: number;
    discountPrice?: number;
    stock: number;
    images: string[];
    rating: number;
    numReviews: number;
  }>;
  reviews: ProductReviewData[];
}

type LeanProduct = IProduct & {
  _id: Types.ObjectId;
  createdAt?: Date;
};

function toRelatedProduct(product: LeanProduct) {
  return {
    id: product._id.toString(),
    name: product.name,
    category: product.category,
    brand: product.brand ?? "",
    price: product.price,
    discountPrice: product.discountPrice,
    stock: product.stock,
    images: product.images ?? [],
    rating: product.rating ?? 0,
    numReviews: product.numReviews ?? 0,
  };
}

export async function getProductDetails(
  productId: string,
): Promise<ProductDetailsData | null> {
  await connectToDatabase();

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  }).lean<LeanProduct>();

  if (!product) {
    return null;
  }

  const [relatedProducts, reviews, reviewSummary] = await Promise.all([
    Product.find({
      isActive: true,
      category: product.category,
      _id: { $ne: product._id },
    })
      .sort({ rating: -1, numReviews: -1, createdAt: -1 })
      .limit(4)
      .lean<LeanProduct[]>(),
    Review.find({ product: product._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    Review.aggregate<{ averageRating: number; totalReviews: number }>([
      { $match: { product: product._id } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]),
  ]);

  const userIds = [...new Set(reviews.map((review) => review.user.toString()))];
  const users =
    userIds.length > 0
      ? await User.find({ _id: { $in: userIds } })
          .select("_id name")
          .lean()
      : [];
  const userNames = new Map(
    users.map((user) => [user._id.toString(), user.name]),
  );
  const summary = reviewSummary[0];

  return {
    id: product._id.toString(),
    name: product.name,
    description: product.description,
    price: product.price,
    discountPrice: product.discountPrice,
    stock: product.stock,
    category: product.category,
    subCategory: product.subCategory,
    brand: product.brand,
    images: product.images ?? [],
    variants: product.variants ?? [],
    rating: summary?.averageRating ?? product.rating ?? 0,
    numReviews: summary?.totalReviews ?? product.numReviews ?? 0,
    relatedProducts: relatedProducts.map(toRelatedProduct),
    reviews: reviews.map((review) => ({
      id: review._id.toString(),
      customerName: userNames.get(review.user.toString()) ?? "Customer",
      rating: review.rating,
      comment: review.comment,
      createdAt:
        review.createdAt?.toISOString() ?? review._id.getTimestamp().toISOString(),
    })),
  };
}

export async function getProductReviews(productId: string) {
  await connectToDatabase();

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  })
    .select("_id")
    .lean();

  if (!product) {
    return null;
  }

  const [reviews, summary] = await Promise.all([
    Review.find({ product: product._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
    Review.aggregate<{ averageRating: number; totalReviews: number }>([
      { $match: { product: product._id } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]),
  ]);

  const userIds = [...new Set(reviews.map((review) => review.user.toString()))];
  const users =
    userIds.length > 0
      ? await User.find({ _id: { $in: userIds } })
          .select("_id name")
          .lean()
      : [];
  const userNames = new Map(
    users.map((user) => [user._id.toString(), user.name]),
  );

  return {
    reviews: reviews.map((review) => ({
      id: review._id.toString(),
      customerName: userNames.get(review.user.toString()) ?? "Customer",
      rating: review.rating,
      comment: review.comment,
      createdAt:
        review.createdAt?.toISOString() ?? review._id.getTimestamp().toISOString(),
    })),
    averageRating: summary[0]?.averageRating ?? 0,
    totalReviews: summary[0]?.totalReviews ?? 0,
  };
}
