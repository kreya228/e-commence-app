interface LoadingSpinnerProps {
  label?: string;
  className?: string;
}

export default function LoadingSpinner({
  label = "Loading",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-block size-6 animate-spin rounded-full border-2 border-brand/20 border-t-brand ${className}`}
    />
  );
}
