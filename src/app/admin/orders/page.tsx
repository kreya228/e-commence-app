import Link from "next/link";
import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

export default async function AdminOrdersPage() {
  await connection();
  await connectToDatabase();
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate("user", "name email")
    .lean();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-ink">Order Management</h1>
      <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {orders.length === 0 ? (
          <div className="grid h-48 place-items-center text-sm text-ink/50">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-paper/60 text-xs uppercase text-ink/45">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8">
                {orders.map((order) => {
                  const user = typeof order.user === "object" && order.user && "name" in order.user
                    ? order.user as { name?: string }
                    : undefined;
                  return (
                    <tr key={order._id!.toString()}>
                      <td className="px-5 py-4 font-semibold text-brand">#{order.orderNumber}</td>
                      <td className="px-5 py-4">{order.shippingAddress.fullName || user?.name || "Customer"}</td>
                      <td className="px-5 py-4 text-ink/55">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-5 py-4 font-semibold">${order.total.toFixed(2)}</td>
                      <td className="px-5 py-4">{order.status}</td>
                      <td className="px-5 py-4">
                        <Link href={`/admin/orders/${order._id!.toString()}`} className="font-semibold text-brand hover:underline">
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
