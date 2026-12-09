import { cacheLife } from "next/cache";
import { Types } from "mongoose";
import {
  connectToDatabase,
  MongoConfigurationError,
} from "@/lib/mongodb";
import Order from "@/models/Order";
import Product, { type IProduct } from "@/models/Product";

export interface StorefrontProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  category: string;
  brand: string;
  images: string[];
  rating: number;
  numReviews: number;
  isNew: boolean;
}

export interface StorefrontCategory {
  name: string;
  productCount: number;
  image: string | null;
}

export type StorefrontStatus = "ready" | "unconfigured" | "error";

export interface HomeStorefrontData {
  status: StorefrontStatus;
  categories: StorefrontCategory[];
  featuredProducts: StorefrontProduct[];
  bestSellers: StorefrontProduct[];
  newArrivals: StorefrontProduct[];
  trendingProducts: StorefrontProduct[];
  specialOffers: StorefrontProduct[];
}

export interface ProductListData {
  status: StorefrontStatus;
  products: StorefrontProduct[];
}

type LeanProduct = IProduct & {
  _id: Types.ObjectId;
  createdAt?: Date;
};

interface CategoryAggregate {
  _id: string;
  productCount: number;
  image?: string;
}

const productFields =
  "_id name description price discountPrice stock category brand images rating numReviews createdAt";

function serializeProduct(
  product: LeanProduct,
  isNew = false,
): StorefrontProduct {
  return {
    id: product._id.toString(),
    name: product.name,
    description: product.description,
    price: product.price,
    discountPrice: product.discountPrice,
    stock: product.stock,
    category: product.category,
    brand: product.brand ?? "",
    images: product.images ?? [],
    rating: product.rating ?? 0,
    numReviews: product.numReviews ?? 0,
    isNew,
  };
}

function unavailableData(
  status: Exclude<StorefrontStatus, "ready">,
): HomeStorefrontData {
  return {
    status,
    categories: [],
    featuredProducts: [],
    bestSellers: [],
    newArrivals: [],
    trendingProducts: [],
    specialOffers: [],
  };
}

export async function getHomeStorefrontData(): Promise<HomeStorefrontData> {
  "use cache";
  cacheLife("minutes");

  try {
    await connectToDatabase();

    const [
      featured,
      arrivals,
      categories,
      specialOffers,
      trending,
      bestSellerAgg,
    ] = await Promise.all([
      Product.find({ isActive: true })
        .select(productFields)
        .sort({ featured: -1, rating: -1, numReviews: -1, createdAt: -1 })
        .limit(8)
        .lean<LeanProduct[]>(),
      Product.find({ isActive: true })
        .select(productFields)
        .sort({ createdAt: -1 })
        .limit(8)
        .lean<LeanProduct[]>(),
      Product.aggregate<CategoryAggregate>([
        {
          $match: {
            isActive: true,
            category: { $type: "string", $ne: "" },
          },
        },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: "$category",
            productCount: { $sum: 1 },
            image: { $first: { $arrayElemAt: ["$images", 0] } },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
      Product.find({
        isActive: true,
        discountPrice: { $exists: true, $ne: null },
        $expr: { $lt: ["$discountPrice", "$price"] },
      })
        .select(productFields)
        .sort({ createdAt: -1 })
        .limit(8)
        .lean<LeanProduct[]>(),
      Product.find({
        isActive: true,
        numReviews: { $gt: 0 },
        rating: { $gte: 3.5 },
      })
        .select(productFields)
        .sort({ numReviews: -1, rating: -1, createdAt: -1 })
        .limit(8)
        .lean<LeanProduct[]>(),
      Order.aggregate<{ _id: Types.ObjectId; unitsSold: number }>([
        { $match: { status: { $nin: ["CANCELLED", "REFUNDED"] } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.product",
            unitsSold: { $sum: "$items.quantity" },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 12 },
      ]),
    ]);

    let bestSellers: StorefrontProduct[] = [];
    if (bestSellerAgg.length > 0) {
      const orderedIds = bestSellerAgg.map((row) => row._id);
      const bestSellerDocs = await Product.find({
        _id: { $in: orderedIds },
        isActive: true,
      })
        .select(productFields)
        .lean<LeanProduct[]>();

      const byId = new Map(
        bestSellerDocs.map((doc) => [doc._id.toString(), doc]),
      );
      bestSellers = orderedIds
        .map((id) => byId.get(id.toString()))
        .filter((doc): doc is LeanProduct => Boolean(doc))
        .slice(0, 8)
        .map((doc) => serializeProduct(doc));
    }

    return {
      status: "ready",
      categories: categories.map((category) => ({
        name: category._id,
        productCount: category.productCount,
        image: category.image ?? null,
      })),
      featuredProducts: featured.map((product) => serializeProduct(product)),
      bestSellers,
      newArrivals: arrivals.map((product) => serializeProduct(product, true)),
      trendingProducts: trending.map((product) => serializeProduct(product)),
      specialOffers: specialOffers.map((product) => serializeProduct(product)),
    };
  } catch (error) {
    if (error instanceof MongoConfigurationError) {
      return unavailableData("unconfigured");
    }
    console.error("Unable to load storefront data from MongoDB.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return unavailableData("error");
  }
}

export async function getProductsForListing(
  category?: string,
): Promise<ProductListData> {
  "use cache";
  cacheLife("minutes");

  try {
    await connectToDatabase();

    const filter: { isActive: boolean; category?: string } = {
      isActive: true,
    };
    if (category) {
      filter.category = category;
    }

    const products = await Product.find(filter)
      .select(productFields)
      .sort({ createdAt: -1 })
      .limit(48)
      .lean<LeanProduct[]>();

    return {
      status: "ready",
      products: products.map((product) => serializeProduct(product)),
    };
  } catch (error) {
    if (error instanceof MongoConfigurationError) {
      return { status: "unconfigured", products: [] };
    }
    console.error("Unable to load product listing from MongoDB.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return { status: "error", products: [] };
  }
}
