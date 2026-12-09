export type ProductSort =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "rating"
  | "discount";

export type ProductViewMode = "grid" | "list";

export interface ProductListingFilters {
  search: string;
  categories: string[];
  brands: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  onSale: boolean;
  sort: ProductSort;
  view: ProductViewMode;
  page: number;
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
  for (const brand of filters.brands) {
    query.append("brand", brand);
  }
  if (filters.minPrice !== undefined) {
    query.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    query.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.minRating !== undefined) {
    query.set("minRating", String(filters.minRating));
  }
  if (filters.onSale) {
    query.set("onSale", "true");
  }
  if (filters.sort !== "featured") query.set("sort", filters.sort);
  if (filters.view !== "grid") query.set("view", filters.view);
  query.set("page", String(page));

  return `/products?${query.toString()}`;
}
