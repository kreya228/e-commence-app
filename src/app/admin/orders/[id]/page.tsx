import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  MapPin,
  Package,
  User as UserIcon,
} from "lucide-react";
import { auth } from "@/auth";
import { requireAdminActor } from "@/lib/services/admin-orders";
import { getAdminOrderById } from "@/lib/orders/queries";
import {
  getOrderStatusBadgeClass,
  getPaymentStatusBadgeClass,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_SEQUENCE,
  PAYMENT_STATUS_LABELS,
} from "@/lib/orders/workflow";
import AdminOrderActions from "@/components/admin/AdminOrderActions";

export default async function AdminOrderDetailsPage({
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
  const order = await getAdminOrderById(id);
  if (!order) notFound();

  const currentStepIndex = ORDER_STATUS_SEQUENCE.indexOf(order.status);
  const isTerminalNegative =
    order.status === "CANCELLED" || order.status === "REFUNDED";

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              <ArrowLeft size={14} />
              Back to Orders
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
                Order #{order.orderNumber}
              </h1>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getOrderStatusBadgeClass(
                  order.status,
                )}`}
              >
                {ORDER_STATUS_LABELS[order.status]}
              </span>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getPaymentStatusBadgeClass(
                  order.paymentStatus,
                )}`}
              >
                COD · {PAYMENT_STATUS_LABELS[order.paymentStatus]}
              </span>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink/55">
              <Calendar size={13} />
              Placed on{" "}
              {order.createdAt
                ? new Date(order.createdAt).toLocaleString()
                : "—"}
              {order.stockRestored ? (
                <span className="ml-2 rounded-full bg-sand px-2 py-0.5 font-semibold text-ink/70">
                  Stock Restored
                </span>
              ) : null}
            </p>
          </div>
        </div>

        {/* Workflow Progress Stepper */}
        <section className="mt-6 rounded-2xl border border-ink/10 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink/50">
              Fulfillment Workflow
            </h2>
            {isTerminalNegative ? (
              <span className="text-xs font-semibold text-rose-600">
                Order is {ORDER_STATUS_LABELS[order.status]}
              </span>
            ) : null}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ORDER_STATUS_SEQUENCE.map((step, index) => {
              const reached = !isTerminalNegative && currentStepIndex >= index;
              const isCurrent = !isTerminalNegative && currentStepIndex === index;
              return (
                <div
                  key={step}
                  className={`rounded-xl border px-3.5 py-3 text-xs transition ${
                    isCurrent
                      ? "border-brand bg-brand/5 font-bold text-brand"
                      : reached
                        ? "border-emerald-200 bg-emerald-50/70 font-semibold text-emerald-800"
                        : "border-ink/10 bg-paper/50 text-ink/45"
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-wider opacity-75">
                    Step {index + 1}
                  </p>
                  <p className="mt-1">{ORDER_STATUS_LABELS[step]}</p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Left Column: Items, Actions, Timeline */}
          <div className="space-y-6 lg:col-span-2">
            {/* Ordered Products (Order Snapshot) */}
            <section className="rounded-2xl border border-ink/10 bg-white p-5">
              <div className="flex items-center justify-between border-b border-ink/8 pb-4">
                <div className="flex items-center gap-2">
                  <Package size={18} className="text-brand" />
                  <h2 className="text-base font-semibold text-ink">
                    Ordered Products ({order.items.length})
                  </h2>
                </div>
                <span className="text-xs text-ink/45">Order snapshot</span>
              </div>

              <div className="divide-y divide-ink/8">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.productId}-${index}`}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      {item.productImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="h-16 w-16 shrink-0 rounded-xl border border-ink/10 object-cover"
                        />
                      ) : (
                        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-sand text-xs font-semibold text-ink/45">
                          No img
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-ink">
                          {item.productName}
                        </p>
                        {item.variant ? (
                          <p className="mt-0.5 text-xs text-ink/55">
                            {item.variant.name}: {item.variant.value}
                            {item.variant.sku ? ` · SKU: ${item.variant.sku}` : ""}
                          </p>
                        ) : null}
                        <p className="mt-1 text-xs text-ink/60">
                          ${item.unitPrice.toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-ink/45">Line total</p>
                      <p className="text-sm font-bold text-ink">
                        ${item.lineTotal.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-2 space-y-2 border-t border-ink/10 pt-4 text-sm">
                <div className="flex justify-between text-ink/70">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-ink/70">
                  <span>Shipping charges</span>
                  <span>${order.shippingFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-ink/70">
                  <span>Discount</span>
                  <span>
                    {order.discount > 0
                      ? `-$${order.discount.toFixed(2)}`
                      : "$0.00"}
                  </span>
                </div>
                <div className="flex justify-between border-t border-ink/8 pt-2.5 text-base font-bold text-ink">
                  <span>Final order amount</span>
                  <span className="text-brand">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </section>

            {/* Interactive Admin Controls */}
            <AdminOrderActions order={order} />

            {/* Order Timeline */}
            <section className="rounded-2xl border border-ink/10 bg-white p-5">
              <h2 className="text-base font-semibold text-ink">
                Order Timeline
              </h2>
              {order.statusHistory.length === 0 ? (
                <p className="mt-3 text-sm text-ink/50">
                  No timeline events recorded yet.
                </p>
              ) : (
                <ol className="mt-4 space-y-4">
                  {order.statusHistory.map((entry, idx) => (
                    <li
                      key={`${entry.status}-${entry.changedAt}-${idx}`}
                      className="flex gap-3 border-l-2 border-brand/25 pl-4"
                    >
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${getOrderStatusBadgeClass(
                              entry.status,
                            )}`}
                          >
                            {ORDER_STATUS_LABELS[entry.status]}
                          </span>
                          <span className="text-xs text-ink/45">
                            {new Date(entry.changedAt).toLocaleString()}
                          </span>
                        </div>
                        {entry.note ? (
                          <p className="mt-1 text-sm text-ink/75">
                            {entry.note}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          {/* Right Column: Customer, Shipping, Payment */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-ink/10 bg-white p-5 text-sm">
              <div className="flex items-center gap-2 border-b border-ink/8 pb-3">
                <UserIcon size={17} className="text-brand" />
                <h2 className="font-semibold text-ink">Customer Information</h2>
              </div>
              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-xs text-ink/45">Name</dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {order.customer.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Email</dt>
                  <dd className="mt-0.5 text-ink/80">{order.customer.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Phone</dt>
                  <dd className="mt-0.5 text-ink/80">
                    {order.shippingAddress.phone}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-ink/10 bg-white p-5 text-sm">
              <div className="flex items-center gap-2 border-b border-ink/8 pb-3">
                <MapPin size={17} className="text-brand" />
                <h2 className="font-semibold text-ink">Shipping Address</h2>
              </div>
              <address className="mt-4 space-y-1 not-italic text-ink/80">
                <p className="font-semibold text-ink">
                  {order.shippingAddress.fullName}
                </p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 ? (
                  <p>{order.shippingAddress.addressLine2}</p>
                ) : null}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.postalCode}
                </p>
                <p>{order.shippingAddress.country}</p>
                <p className="pt-1 text-xs text-ink/55">
                  Phone: {order.shippingAddress.phone}
                </p>
              </address>
            </section>

            <section className="rounded-2xl border border-ink/10 bg-white p-5 text-sm">
              <div className="flex items-center gap-2 border-b border-ink/8 pb-3">
                <CreditCard size={17} className="text-brand" />
                <h2 className="font-semibold text-ink">Payment Information</h2>
              </div>
              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-xs text-ink/45">Payment Method</dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    Cash on Delivery ({order.paymentMethod})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Payment Status</dt>
                  <dd className="mt-1">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getPaymentStatusBadgeClass(
                        order.paymentStatus,
                      )}`}
                    >
                      {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                    </span>
                  </dd>
                </div>
                {order.paymentCollectedAt ? (
                  <div>
                    <dt className="text-xs text-ink/45">Collected At</dt>
                    <dd className="mt-0.5 text-ink/80">
                      {new Date(order.paymentCollectedAt).toLocaleString()}
                    </dd>
                  </div>
                ) : null}
                {order.deliveredAt ? (
                  <div>
                    <dt className="text-xs text-ink/45">Delivered At</dt>
                    <dd className="mt-0.5 text-ink/80">
                      {new Date(order.deliveredAt).toLocaleString()}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
