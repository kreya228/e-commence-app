import type { LucideIcon } from "lucide-react";

export default function StatCard({
  title,
  value,
  icon: Icon,
  accent = false,
}: {
  title: string;
  value: string | number;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <article className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-ink/55">{title}</p>
          <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
        </div>
        <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${accent ? "bg-accent text-brand" : "bg-brand/8 text-brand"}`}>
          <Icon size={21} />
        </div>
      </div>
    </article>
  );
}
