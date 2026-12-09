import Link from "next/link";

export type RecentOrderRow = {
  id: string;
  orderNumber: string;
  customerName: string;
  createdAt: string;
  total: number;
  paymentMethod: "COD";
  paymentStatus: "Collected" | "Pending" | "Refunded";
  status: string;
};

function statusClass(status: string) {
  if (status === "DELIVERED") return "bg-emerald-50 text-emerald-700";
  if (status === "CONFIRMED") return "bg-teal-50 text-teal-700";
  if (status === "CANCELLED" || status === "REFUNDED") return "bg-rose-50 text-rose-700";
  if (status === "SHIPPED") return "bg-blue-50 text-blue-700";
  if (status === "PROCESSING") return "bg-amber-50 text-amber-700";
  return "bg-sand text-ink/65";
}

export default function RecentOrders({ orders }: { orders: RecentOrderRow[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
      <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
        <h2 className="font-semibold text-ink">Recent Orders</h2>
        <Link href="/admin/orders" className="text-sm font-semibold text-brand hover:underline">View all</Link>
      </div>
      {orders.length === 0 ? (
        <div className="grid h-44 place-items-center text-sm text-ink/50">No recent orders.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-paper/60 text-xs uppercase tracking-wider text-ink/45">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-paper/30">
                  <td className="px-5 py-4 font-semibold text-brand">#{order.orderNumber}</td>
                  <td className="px-5 py-4 text-ink/75">{order.customerName}</td>
                  <td className="px-5 py-4 text-ink/55">{order.createdAt}</td>
                  <td className="px-5 py-4 font-semibold">${order.total.toFixed(2)}</td>
                  <td className="px-5 py-4">
                    <p className="font-medium">COD</p>
                    <p className="mt-1 text-xs text-ink/50">{order.paymentStatus}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${statusClass(order.status)}`}>{order.status}</span>
                  </td>
                  <td className="px-5 py-4"><Link href={`/admin/orders/${order.id}`} className="font-semibold text-brand hover:underline">View Details</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
