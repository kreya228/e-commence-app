import { Star } from "lucide-react";
import type { ProductReviewData } from "@/lib/product-details";
import Card from "@/components/ui/Card";

interface ReviewListProps {
  reviews: ProductReviewData[];
  averageRating: number;
  totalReviews: number;
}

export default function ReviewList({
  reviews,
  averageRating,
  totalReviews,
}: ReviewListProps) {
  return (
    <section aria-labelledby="reviews-title" className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">
            Customer feedback
          </p>
          <h2
            id="reviews-title"
            className="mt-2 text-2xl font-semibold tracking-tight text-brand sm:text-3xl"
          >
            Reviews &amp; ratings
          </h2>
        </div>
        <p className="flex items-center gap-2 text-sm text-ink/60">
          <Star
            aria-hidden="true"
            size={17}
            className="fill-amber-400 text-amber-400"
          />
          <strong className="text-ink">{averageRating.toFixed(1)}</strong>
          <span>from {totalReviews} reviews</span>
        </p>
      </div>

      {reviews.length > 0 ? (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {reviews.map((review) => (
            <Card key={review.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-ink">
                    {review.customerName}
                  </h3>
                  <time
                    dateTime={review.createdAt}
                    className="mt-1 block text-xs text-ink/45"
                  >
                    {new Intl.DateTimeFormat("en", {
                      dateStyle: "medium",
                    }).format(new Date(review.createdAt))}
                  </time>
                </div>
                <span
                  aria-label={`${review.rating} out of 5 stars`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-ink"
                >
                  <Star
                    aria-hidden="true"
                    size={15}
                    className="fill-amber-400 text-amber-400"
                  />
                  {review.rating}
                </span>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-ink/65">
                {review.comment}
              </p>
            </Card>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-2xl border border-dashed border-ink/15 bg-white/70 px-5 py-8 text-center text-sm text-ink/55">
          No customer reviews yet.
        </p>
      )}
    </section>
  );
}
