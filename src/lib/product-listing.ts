import { Types } from "mongoose";
import {
  connectToDatabase,
  MongoConfigurationError,
} from "@/lib/mongodb";
import Product, { type IProduct } from "@/models/Product";

export const PRODUCTS_PER_PAGE = 12;

export type ProductSort =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "rating";

export interface ProductListingParams {
  search?: string | string[];
  category?: string | string[];
  minPrice?: string | string[];
  maxPrice?: string | string[];
  sort?: string | string[];
  page?: string | string[];
}

export interface ProductListingFilters {
  search: string;
  categories: string[];
  minPrice?: number;
  maxPrice?: number;
  sort: ProductSort;
  page: number;
}

export interface ListedProduct {
  id: string;
  name: string;
  description: string;
  price: number;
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

interface ProductQuery {
  isActive: boolean;
  $or?: Array<{
    name?: RegExp;
    brand?: RegExp;
    category?: RegExp;
    description?: RegExp;
  }>;
  category?: { $in: string[] };
  price?: { $gte?: number; $lte?: number };
}

const productFields =
  "_id name description price stock category brand images rating numReviews createdAt";

function firstValue(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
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

  const categories = [
    ...new Set(
      (Array.isArray(params.category)
        ? params.category
        : params.category
          ? [params.category]
          : []
      )
        .map((category) => category.trim())
        .filter((category) => category.length > 0 && category.length <= 80),
    ),
  ].slice(0, 10);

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

  const allowedSorts: ProductSort[] = [
    "featured",
    "price-asc",
    "price-desc",
    "newest",
    "rating",
  ];
  const rawSort = firstValue(params.sort);
  const sort = allowedSorts.includes(rawSort as ProductSort)
    ? (rawSort as ProductSort)
    : "featured";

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
      minPrice,
      maxPrice,
      sort,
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
    default:
      return {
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

    const categories = await Product.distinct("category", { isActive: true });
    const availableCategories = categories
      .filter((category): category is string => typeof category === "string")
      .sort((left, right) => left.localeCompare(right));

    if (errors.length > 0) {
      return {
        ...unavailableResult("ready", filters, errors),
        categories: availableCategories,
      };
    }

    const query: ProductQuery = { isActive: true };
    if (filters.search) {
      const partialMatch = new RegExp(escapeRegExp(filters.search), "i");
      query.$or = [
        { name: partialMatch },
        { brand: partialMatch },
        { category: partialMatch },
        { description: partialMatch },
      ];
    }
    if (filters.categories.length > 0) {
      query.category = { $in: filters.categories };
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};
      if (filters.minPrice !== undefined) {
        query.price.$gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        query.price.$lte = filters.maxPrice;
      }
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

export function buildProductListingHref(
  filters: ProductListingFilters,
  page: number,
) {
  const query = new URLSearchParams();
  if (filters.search) query.set("search", filters.search);
  for (const category of filters.categories) {
    query.append("category", category);
  }
  if (filters.minPrice !== undefined) {
    query.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    query.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.sort !== "featured") query.set("sort", filters.sort);
  query.set("page", String(page));

  return `/products?${query.toString()}`;
}
