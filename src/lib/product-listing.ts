import { Types } from "mongoose";
import {
  connectToDatabase,
  MongoConfigurationError,
} from "@/lib/mongodb";
import Product, { type IProduct } from "@/models/Product";

import {
  buildProductListingHref,
  type ProductListingFilters,
  type ProductSort,
  type ProductViewMode,
} from "@/lib/product-listing-shared";

export {
  buildProductListingHref,
  type ProductListingFilters,
  type ProductSort,
  type ProductViewMode,
};

export const PRODUCTS_PER_PAGE = 12;

export interface ProductListingParams {
  search?: string | string[];
  category?: string | string[];
  brand?: string | string[];
  minPrice?: string | string[];
  maxPrice?: string | string[];
  minRating?: string | string[];
  onSale?: string | string[];
  sort?: string | string[];
  view?: string | string[];
  page?: string | string[];
}

export interface ListedProduct {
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

export interface ProductListingResult {
  status: "ready" | "unconfigured" | "error";
  products: ListedProduct[];
  categories: string[];
  brands: string[];
  filters: ProductListingFilters;
  errors: string[];
  currentPage: number;
  totalPages: number;
  totalProducts: number;
}

type LeanProduct = IProduct & {
  _id: Types.ObjectId;
  createdAt?: Date;
};

const productFields =
  "_id name description price discountPrice stock category brand images rating numReviews createdAt";

function firstValue(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseListParam(value?: string | string[]): string[] {
  return [
    ...new Set(
      (Array.isArray(value) ? value : value ? [value] : [])
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0 && entry.length <= 80),
    ),
  ].slice(0, 12);
}

function parsePrice(
  value: string | undefined,
  label: string,
  errors: string[],
): number | undefined {
  if (value === undefined || value.trim() === "") {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    errors.push(`${label} must be a non-negative number.`);
    return undefined;
  }

  return parsed;
}

export function parseProductListingFilters(
  params: ProductListingParams,
): { filters: ProductListingFilters; errors: string[] } {
  const errors: string[] = [];
  const rawSearch = firstValue(params.search)?.trim() ?? "";
  const search = rawSearch.slice(0, 100);
  if (rawSearch.length > 100) {
    errors.push("Search must be 100 characters or fewer.");
  }

  const categories = parseListParam(params.category);
  const brands = parseListParam(params.brand);

  const minPrice = parsePrice(
    firstValue(params.minPrice),
    "Minimum price",
    errors,
  );
  const maxPrice = parsePrice(
    firstValue(params.maxPrice),
    "Maximum price",
    errors,
  );
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    errors.push("Minimum price cannot be greater than maximum price.");
  }

  const rawMinRating = firstValue(params.minRating);
  let minRating: number | undefined;
  if (rawMinRating !== undefined && rawMinRating.trim() !== "") {
    const parsedRating = Number(rawMinRating);
    if (Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5) {
      minRating = parsedRating;
    } else {
      errors.push("Minimum rating must be between 1 and 5.");
    }
  }

  const onSale = firstValue(params.onSale) === "true";

  const allowedSorts: ProductSort[] = [
    "featured",
    "price-asc",
    "price-desc",
    "newest",
    "rating",
    "discount",
  ];
  const rawSort = firstValue(params.sort);
  const sort = allowedSorts.includes(rawSort as ProductSort)
    ? (rawSort as ProductSort)
    : "featured";

  const rawView = firstValue(params.view);
  const view: ProductViewMode = rawView === "list" ? "list" : "grid";

  const rawPage = firstValue(params.page);
  const parsedPage = rawPage === undefined ? 1 : Number(rawPage);
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  if (rawPage !== undefined && page === 1 && parsedPage !== 1) {
    errors.push("Page number must be a positive whole number.");
  }

  return {
    filters: {
      search,
      categories,
      brands,
      minPrice,
      maxPrice,
      minRating,
      onSale,
      sort,
      view,
      page,
    },
    errors,
  };
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toListedProduct(product: LeanProduct): ListedProduct {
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
    isNew:
      product.createdAt !== undefined &&
      Date.now() - product.createdAt.getTime() < 30 * 24 * 60 * 60 * 1000,
  };
}

function sortForProducts(sort: ProductSort): Record<string, 1 | -1> {
  switch (sort) {
    case "price-asc":
      return { price: 1 as const, _id: 1 as const };
    case "price-desc":
      return { price: -1 as const, _id: 1 as const };
    case "newest":
      return { createdAt: -1 as const, _id: -1 as const };
    case "rating":
      return { rating: -1 as const, numReviews: -1 as const, _id: -1 as const };
    case "discount":
      return { discountPrice: 1 as const, createdAt: -1 as const, _id: -1 as const };
    default:
      return {
        featured: -1 as const,
        rating: -1 as const,
        numReviews: -1 as const,
        createdAt: -1 as const,
        _id: -1 as const,
      };
  }
}

function unavailableResult(
  status: "ready" | "unconfigured" | "error",
  filters: ProductListingFilters,
  errors: string[],
): ProductListingResult {
  return {
    status,
    products: [],
    categories: [],
    brands: [],
    filters,
    errors,
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
  };
}

export async function getProductListing(
  params: ProductListingParams,
): Promise<ProductListingResult> {
  const { filters, errors } = parseProductListingFilters(params);

  try {
    await connectToDatabase();

    const [categories, brands] = await Promise.all([
      Product.distinct("category", { isActive: true }),
      Product.distinct("brand", {
        isActive: true,
        brand: { $type: "string", $ne: "" },
      }),
    ]);

    const availableCategories = categories
      .filter((category): category is string => typeof category === "string")
      .sort((left, right) => left.localeCompare(right));
    const availableBrands = brands
      .filter((brand): brand is string => typeof brand === "string" && brand.trim() !== "")
      .sort((left, right) => left.localeCompare(right));

    if (errors.length > 0) {
      return {
        ...unavailableResult("ready", filters, errors),
        categories: availableCategories,
        brands: availableBrands,
      };
    }

    const query: Record<string, unknown> = { isActive: true };
    const andConditions: Record<string, unknown>[] = [];

    if (filters.search) {
      const partialMatch = new RegExp(escapeRegExp(filters.search), "i");
      andConditions.push({
        $or: [
          { name: partialMatch },
          { brand: partialMatch },
          { category: partialMatch },
          { description: partialMatch },
        ],
      });
    }
    if (filters.categories.length > 0) {
      andConditions.push({ category: { $in: filters.categories } });
    }
    if (filters.brands.length > 0) {
      andConditions.push({ brand: { $in: filters.brands } });
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceRange: { $gte?: number; $lte?: number } = {};
      if (filters.minPrice !== undefined) {
        priceRange.$gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        priceRange.$lte = filters.maxPrice;
      }
      andConditions.push({
        $or: [
          { discountPrice: priceRange },
          {
            $or: [
              { discountPrice: { $exists: false } },
              { discountPrice: null },
            ],
            price: priceRange,
          },
        ],
      });
    }
    if (filters.minRating !== undefined) {
      andConditions.push({ rating: { $gte: filters.minRating } });
    }
    if (filters.onSale) {
      andConditions.push({
        discountPrice: { $exists: true, $ne: null },
        $expr: { $lt: ["$discountPrice", "$price"] },
      });
    }

    if (andConditions.length === 1) {
      Object.assign(query, andConditions[0]);
    } else if (andConditions.length > 1) {
      query.$and = andConditions;
    }

    const totalProducts = await Product.countDocuments(query);

    const totalPages = Math.max(
      1,
      Math.ceil(totalProducts / PRODUCTS_PER_PAGE),
    );
    const currentPage = Math.min(filters.page, totalPages);
    const products = await Product.find(query)
      .select(productFields)
      .sort(sortForProducts(filters.sort))
      .skip((currentPage - 1) * PRODUCTS_PER_PAGE)
      .limit(PRODUCTS_PER_PAGE)
      .lean<LeanProduct[]>();

    return {
      status: "ready",
      products: products.map(toListedProduct),
      categories: availableCategories,
      brands: availableBrands,
      filters: { ...filters, page: currentPage },
      errors,
      currentPage,
      totalPages,
      totalProducts,
    };
  } catch (error) {
    if (error instanceof MongoConfigurationError) {
      return unavailableResult("unconfigured", filters, errors);
    }
    console.error("Unable to load filtered products from MongoDB.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return unavailableResult("error", filters, errors);
  }
}
