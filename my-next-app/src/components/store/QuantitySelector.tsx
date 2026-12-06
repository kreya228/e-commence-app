"use client";

interface QuantitySelectorProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

export default function QuantitySelector({
  value,
  max,
  onChange,
}: QuantitySelectorProps) {
  const unavailable = max < 1;

  return (
    <div>
      <label
        htmlFor="product-quantity"
        className="mb-2 block text-sm font-medium text-ink"
      >
        Quantity
      </label>
      <div className="inline-flex h-11 items-center overflow-hidden rounded-xl border border-ink/10 bg-white">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={unavailable || value <= 1}
          onClick={() => onChange(Math.max(1, value - 1))}
          className="flex size-11 items-center justify-center text-lg text-ink transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          −
        </button>
        <input
          id="product-quantity"
          type="number"
          min={1}
          max={Math.max(1, max)}
          value={value}
          disabled={unavailable}
          onChange={(event) => {
            const nextValue = Number(event.target.value);
            if (Number.isInteger(nextValue)) {
              onChange(Math.min(Math.max(1, nextValue), max));
            }
          }}
          className="h-full w-12 border-x border-ink/10 bg-transparent text-center text-sm font-semibold text-ink outline-none disabled:opacity-50"
        />
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={unavailable || value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex size-11 items-center justify-center text-lg text-ink transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}
