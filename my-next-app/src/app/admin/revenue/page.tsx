import { connectToDatabase } from "@/lib/mongodb";
import RevenueEntry from "@/models/RevenueEntry";
import { connection } from "next/server";

export default async function AdminRevenuePage() {
  await connection();
  await connectToDatabase();
  const [total, monthly] = await Promise.all([
    RevenueEntry.aggregate<{ total: number }>([
      {
        $group: {
          _id: null,
          total: {
            $sum: {
              $cond: [
                { $eq: ["$type", "SALE"] },
                "$amount",
                { $multiply: ["$amount", -1] },
              ],
            },
          },
        },
      },
    ]),
    RevenueEntry.aggregate<{ _id: string; revenue: number }>([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          revenue: {
            $sum: {
              $cond: [
                { $eq: ["$type", "SALE"] },
                "$amount",
                { $multiply: ["$amount", -1] },
              ],
            },
          },
        },
      },
      { $sort: { _id: -1 } },
    ]),
  ]);
  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-ink">Revenue</h1>
      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-ink/10 bg-white p-6">
          <p className="text-sm text-ink/55">Total collected revenue</p>
          <p className="mt-2 text-3xl font-bold text-brand">${(total[0]?.total ?? 0).toFixed(2)}</p>
        </article>
        <article className="rounded-2xl border border-ink/10 bg-white p-6">
          <p className="text-sm text-ink/55">Monthly revenue</p>
          <div className="mt-3 space-y-2">
            {monthly.map((row) => (
              <div key={row._id} className="flex justify-between text-sm"><span>{row._id}</span><b>${row.revenue.toFixed(2)}</b></div>
            ))}
            {monthly.length === 0 ? <p className="text-sm text-ink/45">No revenue entries.</p> : null}
          </div>
        </article>
      </section>
    </main>
  );
}
