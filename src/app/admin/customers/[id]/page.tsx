import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  Calendar,
  CircleDollarSign,
  Mail,
  MessageSquare,
  ShoppingBag,
  Star,
  User as UserIcon,
} from "lucide-react";
import { auth } from "@/auth";
import StatCard from "@/components/admin/StatCard";
import { getOrderStatusBadgeClass, ORDER_STATUS_LABELS } from "@/lib/orders/workflow";
import { getAdminCustomerById } from "@/lib/services/admin-customers";
import { requireAdminActor } from "@/lib/services/admin-orders";

export default async function AdminCustomerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login");
  const admin = await requireAdminActor();
  if (!admin) redirect("/account");

  const { id } = await params;
  const data = await getAdminCustomerById(id);
  if (!data) notFound();

  const { customer, stats, orders, reviews } = data;

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        <Link
          href="/admin/customers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
        >
          <ArrowLeft size={14} />
          Back to Customers
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-xl font-bold text-white">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
                  {customer.name}
                </h1>
                <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  {customer.accountStatus}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-ink/55">
                <span className="inline-flex items-center gap-1">
                  <Mail size={13} />
                  {customer.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar size={13} />
                  Registered{" "}
                  {customer.createdAt
                    ? new Date(customer.createdAt).toLocaleDateString()
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Orders"
            value={stats.totalOrders}
            icon={ShoppingBag}
          />
          <StatCard
            title="Total Spending"
            value={`$${stats.totalSpending.toFixed(2)}`}
            icon={CircleDollarSign}
            accent
          />
          <StatCard
            title="Submitted Reviews"
            value={stats.reviewCount}
            icon={MessageSquare}
          />
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Order History */}
          <section className="overflow-hidden rounded-2xl border border-ink/10 bg-white lg:col-span-2">
            <div className="flex items-center justify-between border-b border-ink/8 px-5 py-4">
              <h2 className="font-semibold text-ink">Order History</h2>
              <span className="text-xs text-ink/50">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="grid h-44 place-items-center text-sm text-ink/50">
                This customer has not placed any orders yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-paper/60 text-xs uppercase tracking-wider text-ink/45">
                    <tr>
                      <th className="px-5 py-3">Order</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Items</th>
                      <th className="px-5 py-3">Total</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-paper/30">
                        <td className="px-5 py-3.5 font-semibold text-brand">
                          #{order.orderNumber}
                        </td>
                        <td className="px-5 py-3.5 text-ink/60">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-ink/70">
                          {order.itemCount}
                        </td>
                        <td className="px-5 py-3.5 font-semibold">
                          ${order.total.toFixed(2)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${getOrderStatusBadgeClass(
                              order.status,
                            )}`}
                          >
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="font-semibold text-brand hover:underline"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Profile & Reviews */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-ink/10 bg-white p-5 text-sm">
              <div className="flex items-center gap-2 border-b border-ink/8 pb-3">
                <UserIcon size={17} className="text-brand" />
                <h2 className="font-semibold text-ink">Account Summary</h2>
              </div>
              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-xs text-ink/45">Full Name</dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {customer.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Email</dt>
                  <dd className="mt-0.5 text-ink/80">{customer.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Role</dt>
                  <dd className="mt-0.5 font-medium text-ink/80">
                    {customer.role}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Account Status</dt>
                  <dd className="mt-0.5 font-semibold text-emerald-700">
                    {customer.accountStatus}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-ink/10 bg-white p-5">
              <h2 className="font-semibold text-ink">Product Reviews</h2>
              {reviews.length === 0 ? (
                <p className="mt-3 text-sm text-ink/50">
                  No product reviews submitted yet.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-xl border border-ink/8 bg-paper/40 p-3.5 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/products/${review.productId}`}
                          className="font-semibold text-brand hover:underline"
                        >
                          {review.productName}
                        </Link>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-ink">
                          <Star
                            size={12}
                            className="fill-amber-400 text-amber-400"
                          />
                          {review.rating}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink/75">
                        {review.comment}
                      </p>
                      <p className="mt-1.5 text-[11px] text-ink/45">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
