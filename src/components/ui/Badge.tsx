import type { HTMLAttributes } from "react";

type BadgeTone = "brand" | "accent" | "neutral" | "sale";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const tones: Record<BadgeTone, string> = {
  brand: "bg-brand text-white",
  accent: "bg-accent text-brand",
  neutral: "bg-white/80 text-ink",
  sale: "bg-rose-100 text-rose-700",
};

export default function Badge({
  tone = "neutral",
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${tones[tone]} ${className}`}
      {...props}
    />
  );
}
