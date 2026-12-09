"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";
import {
  buildProductListingHref,
  type ProductListingFilters,
  type ProductSort,
} from "@/lib/product-listing-shared";

interface ProductCatalogToolbarProps {
  filters: ProductListingFilters;
  totalProducts: number;
  currentPage: number;
  totalPages: number;
}

export default function ProductCatalogToolbar({
  filters,
  totalProducts,
  currentPage,
  totalPages,
}: ProductCatalogToolbarProps) {
  const router = useRouter();

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm text-ink/60">
        <span className="font-semibold text-ink">{totalProducts}</span>{" "}
        {totalProducts === 1 ? "product" : "products"} · Page{" "}
        <span className="font-semibold text-ink">{currentPage}</span> of{" "}
        <span className="font-semibold text-ink">{totalPages}</span>
        {filters.search ? (
          <span className="ml-2">
            for <strong className="text-ink">“{filters.search}”</strong>
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor="toolbar-sort"
            className="text-xs font-semibold uppercase tracking-wider text-ink/50"
          >
            Sort
          </label>
          <select
            id="toolbar-sort"
            value={filters.sort}
            onChange={(e) => {
              const nextSort = e.target.value as ProductSort;
              router.push(
                buildProductListingHref({ ...filters, sort: nextSort }, 1),
              );
            }}
            className="rounded-xl border border-ink/10 bg-paper/60 px-3 py-2 text-sm font-medium text-ink outline-none transition focus:border-brand"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest Arrivals</option>
            <option value="rating">Highest Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Special Offers</option>
          </select>
        </div>

        <div
          className="inline-flex rounded-xl border border-ink/10 bg-paper/60 p-1"
          role="group"
          aria-label="Product layout view"
        >
          <Link
            href={buildProductListingHref({ ...filters, view: "grid" }, 1)}
            aria-label="Grid view"
            aria-current={filters.view === "grid" ? "page" : undefined}
            className={`inline-flex size-8 items-center justify-center rounded-lg transition ${
              filters.view === "grid"
                ? "bg-brand text-white shadow-xs"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            <LayoutGrid size={16} />
          </Link>
          <Link
            href={buildProductListingHref({ ...filters, view: "list" }, 1)}
            aria-label="List view"
            aria-current={filters.view === "list" ? "page" : undefined}
            className={`inline-flex size-8 items-center justify-center rounded-lg transition ${
              filters.view === "list"
                ? "bg-brand text-white shadow-xs"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            <List size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
