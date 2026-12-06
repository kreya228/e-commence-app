"use client";

export default function ReviewForm() {
  return (
    <section
      aria-labelledby="review-form-title"
      className="mt-8 rounded-3xl border border-ink/5 bg-white p-5 sm:p-7"
    >
      <h2
        id="review-form-title"
        className="text-lg font-semibold text-brand"
      >
        Share your experience
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink/60">
        Review submission is not enabled yet. It will require a signed-in
        account and a verified purchase before a review can be submitted.
      </p>
      <fieldset disabled className="mt-5 grid gap-4 opacity-55">
        <label className="text-sm font-medium text-ink">
          Rating
          <select
            defaultValue=""
            className="mt-2 block min-h-11 w-full rounded-xl border border-ink/10 bg-white px-3 text-sm"
          >
            <option value="" disabled>
              Select a rating
            </option>
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {rating} {rating === 1 ? "star" : "stars"}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-ink">
          Your review
          <textarea
            rows={4}
            maxLength={2000}
            placeholder="Tell others what you think"
            className="mt-2 block w-full rounded-xl border border-ink/10 bg-white p-3 text-sm"
          />
        </label>
        <button
          type="button"
          disabled
          className="min-h-11 rounded-full bg-brand px-5 text-sm font-semibold text-white disabled:cursor-not-allowed"
        >
          Submit review
        </button>
      </fieldset>
    </section>
  );
}
