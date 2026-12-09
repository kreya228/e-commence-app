import Link from "next/link";
import {
  buildProductListingHref,
  type ProductListingFilters,
} from "@/lib/product-listing";
import Card from "@/components/ui/Card";

interface ProductFiltersProps {
  categories: string[];
  filters: ProductListingFilters;
  error?: string;
}

export default function ProductFilters({
  categories,
  filters,
  error,
}: ProductFiltersProps) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-brand">Filter products</h2>
        <Link
          href="/products"
          className="text-xs font-semibold text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand"
        >
          Clear all
        </Link>
      </div>

      <form action="/products" method="get" className="space-y-5">
        <div>
          <label
            htmlFor="product-search"
            className="mb-2 block text-sm font-medium text-ink"
          >
            Search
          </label>
          <div className="flex gap-2">
            <input
              id="product-search"
              type="search"
              name="search"
              maxLength={100}
              defaultValue={filters.search}
              placeholder="Name, brand or category"
              className="min-w-0 flex-1 rounded-xl border border-ink/10 px-3 py-2.5 text-sm outline-none transition placeholder:text-ink/40 focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
            {filters.search ? (
              <Link
                href={buildProductListingHref(
                  { ...filters, search: "" },
                  1,
                )}
                aria-label="Clear search query"
                className="inline-flex shrink-0 items-center rounded-xl border border-ink/10 px-3 text-xs font-semibold text-ink transition hover:bg-paper"
              >
                Clear
              </Link>
            ) : null}
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Category</legend>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {categories.length > 0 ? (
              categories.map((category) => (
                <label
                  key={category}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-ink/70"
                >
                  <input
                    type="checkbox"
                    name="category"
                    value={category}
                    defaultChecked={filters.categories.includes(category)}
                    className="size-4 rounded border-ink/20 accent-brand"
                  />
                  <span>{category}</span>
                </label>
              ))
            ) : (
              <p className="text-sm text-ink/50">No categories available.</p>
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">
            Price range
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <label className="sr-only" htmlFor="minimum-price">
              Minimum price
            </label>
            <input
              id="minimum-price"
              type="number"
              name="minPrice"
              min="0"
              step="0.01"
              inputMode="decimal"
              defaultValue={filters.minPrice}
              placeholder="Min"
              className="min-w-0 rounded-xl border border-ink/10 px-3 py-2.5 text-sm outline-none transition placeholder:text-ink/40 focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
            <label className="sr-only" htmlFor="maximum-price">
              Maximum price
            </label>
            <input
              id="maximum-price"
              type="number"
              name="maxPrice"
              min="0"
              step="0.01"
              inputMode="decimal"
              defaultValue={filters.maxPrice}
              placeholder="Max"
              className="min-w-0 rounded-xl border border-ink/10 px-3 py-2.5 text-sm outline-none transition placeholder:text-ink/40 focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="product-sort"
            className="mb-2 block text-sm font-medium text-ink"
          >
            Sort by
          </label>
          <select
            id="product-sort"
            name="sort"
            defaultValue={filters.sort}
            className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        <input type="hidden" name="page" value="1" />
        {error ? (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          Apply filters
        </button>
      </form>
    </Card>
  );
}
