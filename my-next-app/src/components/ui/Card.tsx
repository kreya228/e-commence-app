import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export default function Card({
  interactive = false,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-3xl border border-ink/5 bg-white shadow-sm ${interactive ? "transition duration-300 hover:-translate-y-1 hover:shadow-xl" : ""} ${className}`}
      {...props}
    />
  );
}
