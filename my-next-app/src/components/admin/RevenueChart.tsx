"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type RevenuePoint = {
  date: string;
  revenue: number;
  orders: number;
};

export default function RevenueChart({ data }: { data: RevenuePoint[] }) {
  if (data.length === 0) {
    return (
      <div className="grid h-72 place-items-center rounded-xl border border-dashed border-ink/15 bg-paper/40 text-sm text-ink/50">
        No revenue activity for this range.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#193b3215" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#17211d99" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#17211d99" }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} />
          <Tooltip
            formatter={(value, name) => [name === "revenue" ? `$${Number(value).toFixed(2)}` : value, name === "revenue" ? "Revenue" : "Orders"]}
            contentStyle={{ borderRadius: 12, border: "1px solid #193b3220", fontSize: 12 }}
          />
          <Area type="monotone" dataKey="revenue" stroke="#193b32" fill="#d8f078" fillOpacity={0.75} strokeWidth={2.5} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
