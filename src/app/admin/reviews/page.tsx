import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  CheckCircle2,
  MessageSquare,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { auth } from "@/auth";
import DeleteReviewButton from "@/components/admin/DeleteReviewButton";
import StatCard from "@/components/admin/StatCard";
import { requireAdminActor } from "@/lib/services/admin-orders";
import { getAdminReviews } from "@/lib/services/admin-reviews";

type ReviewsSearchParams = Promise<{
  search?: string;
  rating?: string;
  productId?: string;
  page?: string;
}>;

function buildReviewsHref(
  params: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>,
) {
  const merged = { ...params, ...overrides };
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value && value.trim() !== "") {
      query.set(key, value.trim());
    }
  }
  const qs = query.toString();
  return qs ? `/admin/reviews?${qs}` : "/admin/reviews";
}

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: ReviewsSearchParams;
}) {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login");
  const admin = await requireAdminActor();
  if (!admin) redirect("/account");

  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const { rows: reviews, total, totalPages, products, stats } =
    await getAdminReviews({
      search: params.search,
      rating: params.rating,
      productId: params.productId,
      page,
      perPage: 12,
    });

  const baseParams = {
    search: params.search,
    rating: params.rating,
    productId: params.productId,
  };

  const hasActiveFilters = Boolean(
    params.search || params.rating || params.productId,
  );

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/55">
            Moderation &amp; Feedback
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-ink">
            Product Reviews
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            {total} {total === 1 ? "review" : "reviews"} matching current filters
          </p>
        </div>

        {/* Review Statistics */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          <StatCard
            title="Total Reviews"
            value={stats.totalReviews}
            icon={MessageSquare}
            accent
          />
          <StatCard
            title="Average Product Rating"
            value={stats.totalReviews > 0 ? `${stats.averageRating} / 5` : "0 / 5"}
            icon={Star}
          />
          <article className="rounded-2xl border border-ink/10 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/45">
              Rating Distribution
            </p>
            <div className="mt-3 space-y-1.5">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const count = stats.distribution[star];
                const pct =
                  stats.totalReviews > 0
                    ? Math.round((count / stats.totalReviews) * 100)
                    : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-8 font-semibold text-ink">{star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-ink/60">{count}</span>
                  </div>
                );
              })}
            </div>
          </article>
        </section>

        {/* Search & Filters */}
        <form
          method="GET"
          action="/admin/reviews"
          className="mt-6 rounded-2xl border border-ink/10 bg-white p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"
              />
              <input
                name="search"
                defaultValue={params.search ?? ""}
                placeholder="Search by comment, customer, or product..."
                className="w-full rounded-xl border border-ink/10 py-2.5 pl-10 pr-4 text-sm focus:border-brand focus:outline-none"
              />
            </div>

            <select
              name="rating"
              defaultValue={params.rating ?? ""}
              aria-label="Filter by rating"
              className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            >
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={String(r)}>
                  {r} {r === 1 ? "Star" : "Stars"}
                </option>
              ))}
            </select>

            <select
              name="productId"
              defaultValue={params.productId ?? ""}
              aria-label="Filter by product"
              className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            >
              <option value="">All products</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-ink/8 pt-3">
            {hasActiveFilters ? (
              <Link
                href="/admin/reviews"
                className="rounded-xl border border-ink/10 px-4 py-2 text-sm font-semibold text-ink/70 hover:bg-paper"
              >
                Clear filters
              </Link>
            ) : null}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90"
            >
              <SlidersHorizontal size={15} />
              Apply filters
            </button>
          </div>
        </form>

        {/* Reviews Table */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white">
          {reviews.length === 0 ? (
            <div className="grid min-h-48 place-items-center px-6 py-12 text-center text-sm text-ink/50">
              {hasActiveFilters
                ? "No reviews match these filters."
                : "No product reviews have been submitted yet."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-paper/60 text-xs uppercase tracking-wider text-ink/45">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Rating</th>
                    <th className="px-5 py-3">Comment</th>
                    <th className="px-5 py-3">Verification</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/8">
                  {reviews.map((review) => (
                    <tr key={review.id} className="hover:bg-paper/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {review.productImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={review.productImage}
                              alt={review.productName}
                              className="h-10 w-10 rounded-lg border border-ink/10 object-cover"
                            />
                          ) : (
                            <div className="grid h-10 w-10 place-items-center rounded-lg bg-sand text-[10px] font-semibold text-ink/45">
                              N/A
                            </div>
                          )}
                          <Link
                            href={`/products/${review.productId}`}
                            className="font-semibold text-brand hover:underline"
                          >
                            {review.productName}
                          </Link>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/customers/${review.customerId}`}
                          className="font-medium text-ink hover:text-brand hover:underline"
                        >
                          {review.customerName}
                        </Link>
                        <p className="text-xs text-ink/50">
                          {review.customerEmail}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                          <Star
                            size={12}
                            className="fill-amber-400 text-amber-400"
                          />
                          {review.rating}
                        </span>
                      </td>
                      <td className="max-w-xs px-5 py-4 text-ink/75">
                        <p className="line-clamp-2">{review.comment}</p>
                      </td>
                      <td className="px-5 py-4">
                        {review.verifiedPurchase ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            <CheckCircle2 size={12} />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-sand px-2.5 py-1 text-xs font-semibold text-ink/60">
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-ink/55">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <DeleteReviewButton
                          reviewId={review.id}
                          productName={review.productName}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {totalPages > 1 ? (
          <nav
            aria-label="Reviews pagination"
            className="mt-5 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-xs text-ink/55">
              Page {page} of {totalPages}
            </p>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (num) => (
                  <Link
                    key={num}
                    href={buildReviewsHref(baseParams, { page: String(num) })}
                    className={`grid h-9 w-9 place-items-center rounded-lg text-sm font-semibold ${
                      num === page
                        ? "bg-brand text-white"
                        : "border border-ink/10 bg-white hover:bg-paper"
                    }`}
                  >
                    {num}
                  </Link>
                ),
              )}
            </div>
          </nav>
        ) : null}
      </div>
    </main>
  );
}
