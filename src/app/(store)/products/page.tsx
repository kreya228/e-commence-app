import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, SearchX } from "lucide-react";
import Container from "@/components/ui/Container";
import ProductCard from "@/components/store/ProductCard";
import ProductFilters from "@/components/store/ProductFilters";
import {
  buildProductListingHref,
  getProductListing,
  type ProductListingParams,
} from "@/lib/product-listing";

interface ProductsPageProps {
  searchParams: Promise<ProductListingParams>;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function ProductsLoading() {
  return (
    <main className="min-h-[65vh] py-10 sm:py-14">
      <Container>
        <div className="mb-8 h-24 animate-pulse rounded-2xl bg-sand" />
        <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
          <div className="h-80 animate-pulse rounded-3xl bg-white" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="aspect-[4/5] animate-pulse rounded-3xl bg-sand"
              />
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}

async function ProductsContent({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const result = await getProductListing(params);
  const validationError = result.errors[0];

  return (
    <main className="min-h-[65vh] py-10 sm:py-14">
      <Container>
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/65">
            The collection
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
            {result.filters.categories.length === 1
              ? result.filters.categories[0]
              : "Shop all products"}
          </h1>
          <p className="mt-3 text-sm text-ink/60 sm:text-base">
            {result.status === "ready"
              ? `${result.totalProducts} ${result.totalProducts === 1 ? "product" : "products"} to explore`
              : "Product listings are loaded from your MongoDB catalog."}
          </p>
        </div>

        {result.status === "unconfigured" ? (
          <div
            role="status"
            className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
          >
            Product listings are unavailable because <code>MONGODB_URI</code>{" "}
            is not configured. Add it to <code>.env.local</code> and seed your
            product catalog to display products.
          </div>
        ) : null}

        {result.status === "error" ? (
          <div
            role="alert"
            className="mb-8 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-900"
          >
            We couldn’t load products right now. Check the MongoDB connection
            and try again.
          </div>
        ) : null}

        <div className="grid items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
          <ProductFilters
            categories={result.categories}
            filters={result.filters}
            error={validationError}
          />

          <section aria-label="Product results" aria-live="polite">
            {result.products.length > 0 ? (
              <>
                <div className="mb-4 flex items-center justify-between text-sm text-ink/55">
                  <p>
                    Showing page {result.currentPage} of {result.totalPages}
                  </p>
                  {result.filters.search ? (
                    <p>
                      Results for{" "}
                      <strong className="text-ink">
                        “{result.filters.search}”
                      </strong>
                    </p>
                  ) : null}
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {result.products.map((product) => (
                    <ProductCard
                      key={product.id}
                      id={product.id}
                      name={product.name}
                      brand={product.brand}
                      category={product.category}
                      image={product.images[0]}
                      imageAlt={product.name}
                      price={formatPrice(product.price)}
                      priceValue={product.price}
                      stock={product.stock}
                      rating={product.rating.toFixed(1)}
                      reviewCount={product.numReviews}
                      badge={product.isNew ? "New" : undefined}
                      href={`/products/${product.id}`}
                    />
                  ))}
                </div>

                {result.totalPages > 1 ? (
                  <nav
                    aria-label="Product pagination"
                    className="mt-8 flex items-center justify-between gap-4"
                  >
                    {result.currentPage > 1 ? (
                      <Link
                        rel="prev"
                        href={buildProductListingHref(
                          result.filters,
                          result.currentPage - 1,
                        )}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/10 bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
                      >
                        <ArrowLeft aria-hidden="true" size={16} />
                        Previous
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/5 px-4 text-sm font-semibold text-ink/35">
                        <ArrowLeft aria-hidden="true" size={16} />
                        Previous
                      </span>
                    )}
                    <span className="text-sm font-medium text-ink/60">
                      Page {result.currentPage} of {result.totalPages}
                    </span>
                    {result.currentPage < result.totalPages ? (
                      <Link
                        rel="next"
                        href={buildProductListingHref(
                          result.filters,
                          result.currentPage + 1,
                        )}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/10 bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
                      >
                        Next
                        <ArrowRight aria-hidden="true" size={16} />
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/5 px-4 text-sm font-semibold text-ink/35">
                        Next
                        <ArrowRight aria-hidden="true" size={16} />
                      </span>
                    )}
                  </nav>
                ) : null}
              </>
            ) : result.status === "ready" && result.errors.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-ink/15 bg-white/70 px-6 py-10 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-sand text-brand">
                  <SearchX aria-hidden="true" size={22} />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-brand">
                  {result.totalProducts === 0 && result.filters.search
                    ? "No matching products"
                    : "No products available yet"}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-ink/55">
                  {result.filters.search || result.filters.categories.length
                    ? "Try changing your search or filters to see more results."
                    : "Products will appear here once they are added to the catalog."}
                </p>
                {result.filters.search ||
                result.filters.categories.length > 0 ||
                result.filters.minPrice !== undefined ||
                result.filters.maxPrice !== undefined ? (
                  <Link
                    href="/products"
                    className="mt-5 inline-flex min-h-10 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand/90"
                  >
                    Clear all filters
                  </Link>
                ) : null}
              </div>
            ) : result.errors.length > 0 ? (
              <div
                role="alert"
                className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950"
              >
                Please correct the filter values to see matching products.
              </div>
            ) : null}
          </section>
        </div>
      </Container>
    </main>
  );
}

export default function ProductsPage(props: ProductsPageProps) {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
