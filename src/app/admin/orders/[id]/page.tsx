import { notFound } from "next/navigation";
import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

export default async function AdminOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connection();
  await connectToDatabase();
  const order = await Order.findById(id).populate("user", "name email").lean();
  if (!order) notFound();

  const user = typeof order.user === "object" && order.user && "name" in order.user
    ? order.user as { name?: string; email?: string }
    : undefined;

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-ink">Order #{order.orderNumber}</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-ink/10 bg-white p-5 lg:col-span-2">
          <h2 className="font-semibold">Items</h2>
          <div className="mt-4 divide-y divide-ink/8">
            {order.items.map((item, index) => (
              <div key={`${item.product.toString()}-${index}`} className="flex justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold">{item.productName}</p>
                  <p className="mt-1 text-ink/50">Qty {item.quantity}</p>
                </div>
                <p className="font-semibold">${(item.quantity * item.unitPrice).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 text-sm">
          <div><p className="text-ink/45">Status</p><p className="mt-1 font-semibold">{order.status}</p></div>
          <div><p className="text-ink/45">Customer</p><p className="mt-1 font-semibold">{order.shippingAddress.fullName || user?.name}</p></div>
          {user?.email ? <div><p className="text-ink/45">Email</p><p className="mt-1">{user.email}</p></div> : null}
          <div><p className="text-ink/45">Payment</p><p className="mt-1 font-semibold">COD</p></div>
          <div><p className="text-ink/45">Total</p><p className="mt-1 text-lg font-bold">${order.total.toFixed(2)}</p></div>
        </section>
      </div>
    </main>
  );
}
