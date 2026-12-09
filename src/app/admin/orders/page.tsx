import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Search, SlidersHorizontal, ArrowUpDown, RotateCcw, Ban } from "lucide-react";
import { auth } from "@/auth";
import { requireAdminActor } from "@/lib/services/admin-orders";
import { getAdminOrders } from "@/lib/orders/queries";
import {
  ALL_ORDER_STATUSES,
  ALL_PAYMENT_STATUSES,
  getOrderStatusBadgeClass,
  getPaymentStatusBadgeClass,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/orders/workflow";

type AdminOrdersSearchParams = Promise<{
  search?: string;
  orderStatus?: string;
  paymentStatus?: string;
  requestFilter?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
  page?: string;
}>;

function buildOrdersHref(
  params: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>,
) {
  const merged = { ...params, ...overrides };
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value && value.trim() !== "") {
      query.set(key, value.trim());
    }
  }
  const qs = query.toString();
  return qs ? `/admin/orders?${qs}` : "/admin/orders";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: AdminOrdersSearchParams;
}) {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login");
  const admin = await requireAdminActor();
  if (!admin) redirect("/account");

  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const {
    rows: orders,
    total,
    totalPages,
    pendingCancellations,
    pendingReturns,
  } = await getAdminOrders({
    search: params.search,
    orderStatus: params.orderStatus,
    paymentStatus: params.paymentStatus,
    requestFilter: params.requestFilter,
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    sort: params.sort,
    page,
    perPage: 12,
  });

  const baseParams = {
    search: params.search,
    orderStatus: params.orderStatus,
    paymentStatus: params.paymentStatus,
    requestFilter: params.requestFilter,
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    sort: params.sort,
  };

  const hasActiveFilters = Boolean(
    params.search ||
      params.orderStatus ||
      params.paymentStatus ||
      params.requestFilter ||
      params.dateFrom ||
      params.dateTo ||
      (params.sort && params.sort !== "newest"),
  );

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/55">
              Fulfillment &amp; Workflow
            </p>
            <h1 className="mt-1 text-3xl font-semibold text-ink">
              Order Management
            </h1>
            <p className="mt-1 text-sm text-ink/55">
              {total} {total === 1 ? "order" : "orders"} matching current filters
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={buildOrdersHref(baseParams, {
                requestFilter:
                  params.requestFilter === "CANCELLATION" ? undefined : "CANCELLATION",
                page: "1",
              })}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                params.requestFilter === "CANCELLATION"
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : "border-ink/10 bg-white text-ink/70 hover:bg-paper"
              }`}
            >
              <Ban size={14} />
              Cancellation Requests ({pendingCancellations})
            </Link>
            <Link
              href={buildOrdersHref(baseParams, {
                requestFilter:
                  params.requestFilter === "RETURN" ? undefined : "RETURN",
                page: "1",
              })}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                params.requestFilter === "RETURN"
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-ink/10 bg-white text-ink/70 hover:bg-paper"
              }`}
            >
              <RotateCcw size={14} />
              Return Requests ({pendingReturns})
            </Link>
          </div>
        </div>

        <form
          method="GET"
          action="/admin/orders"
          className="mt-6 rounded-2xl border border-ink/10 bg-white p-4"
        >
          {params.requestFilter ? (
            <input type="hidden" name="requestFilter" value={params.requestFilter} />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative sm:col-span-2">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"
              />
              <input
                name="search"
                defaultValue={params.search ?? ""}
                placeholder="Search order ID, customer name or email..."
                className="w-full rounded-xl border border-ink/10 py-2.5 pl-10 pr-4 text-sm focus:border-brand focus:outline-none"
              />
            </div>

            <select
              name="orderStatus"
              defaultValue={params.orderStatus ?? ""}
              aria-label="Filter by order status"
              className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            >
              <option value="">All order statuses</option>
              {ALL_ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_LABELS[status]}
                </option>
              ))}
            </select>

            <select
              name="paymentStatus"
              defaultValue={params.paymentStatus ?? ""}
              aria-label="Filter by payment status"
              className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            >
              <option value="">All payment statuses</option>
              {ALL_PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {PAYMENT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>

            <input
              type="date"
              name="dateFrom"
              defaultValue={params.dateFrom ?? ""}
              aria-label="From date"
              className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            />

            <input
              type="date"
              name="dateTo"
              defaultValue={params.dateTo ?? ""}
              aria-label="To date"
              className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ink/8 pt-3">
            <div className="flex items-center gap-2">
              <ArrowUpDown size={15} className="text-ink/45" />
              <select
                name="sort"
                defaultValue={params.sort ?? "newest"}
                aria-label="Sort orders"
                className="rounded-xl border border-ink/10 px-3 py-2 text-sm focus:border-brand focus:outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              {hasActiveFilters ? (
                <Link
                  href="/admin/orders"
                  className="rounded-xl border border-ink/10 px-4 py-2 text-sm font-semibold text-ink/70 hover:bg-paper"
                >
                  Clear filters
                </Link>
              ) : null}
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90"
              >
                <SlidersHorizontal size={15} />
                Apply filters
              </button>
            </div>
          </div>
        </form>

        <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white">
          {orders.length === 0 ? (
            <div className="grid min-h-56 place-items-center px-6 py-12 text-center">
              <div>
                <p className="text-base font-semibold text-ink">No orders found</p>
                <p className="mt-1 text-sm text-ink/50">
                  {hasActiveFilters
                    ? "Try adjusting your search or filter criteria."
                    : "Orders placed by customers will appear here."}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead className="bg-paper/60 text-xs uppercase tracking-wider text-ink/45">
                    <tr>
                      <th className="px-5 py-3">Order ID</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Total</th>
                      <th className="px-5 py-3">Payment</th>
                      <th className="px-5 py-3">Payment Status</th>
                      <th className="px-5 py-3">Order Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-paper/30">
                        <td className="px-5 py-4 font-semibold text-brand">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="hover:underline"
                          >
                            #{order.orderNumber}
                          </Link>
                        </td>
                        <td className="px-5 py-4 font-medium text-ink">
                          {order.customerName}
                        </td>
                        <td className="px-5 py-4 text-ink/65">
                          {order.customerEmail}
                        </td>
                        <td className="px-5 py-4 text-ink/55">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "—"}
                        </td>
                        <td className="px-5 py-4 font-semibold text-ink">
                          ${order.total.toFixed(2)}
                        </td>
                        <td className="px-5 py-4 font-medium text-ink/75">
                          {order.paymentMethod}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getPaymentStatusBadgeClass(
                              order.paymentStatus,
                            )}`}
                          >
                            {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getOrderStatusBadgeClass(
                                order.status,
                              )}`}
                            >
                              {ORDER_STATUS_LABELS[order.status]}
                            </span>
                            {order.hasPendingCancellation ? (
                              <span className="inline-flex rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                                Cancel Req
                              </span>
                            ) : null}
                            {order.hasPendingReturn ? (
                              <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                                Return Req
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="inline-flex rounded-lg border border-brand/20 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand/5"
                          >
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-ink/8 md:hidden">
                {orders.map((order) => (
                  <div key={order.id} className="space-y-3 p-4 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-brand">
                          #{order.orderNumber}
                        </p>
                        <p className="mt-0.5 font-medium text-ink">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-ink/55">
                          {order.customerEmail}
                        </p>
                      </div>
                      <p className="text-base font-bold text-ink">
                        ${order.total.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getOrderStatusBadgeClass(
                          order.status,
                        )}`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getPaymentStatusBadgeClass(
                          order.paymentStatus,
                        )}`}
                      >
                        COD · {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                      </span>
                      {order.hasPendingCancellation ? (
                        <span className="inline-flex rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                          Cancel Req
                        </span>
                      ) : null}
                      {order.hasPendingReturn ? (
                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          Return Req
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs text-ink/55">
                      <span>
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "—"}
                      </span>
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-semibold text-brand hover:underline"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {totalPages > 1 ? (
          <nav
            aria-label="Orders pagination"
            className="mt-5 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-xs text-ink/55">
              Page {page} of {totalPages}
            </p>
            <div className="flex flex-wrap gap-2">
              {page > 1 ? (
                <Link
                  href={buildOrdersHref(baseParams, { page: String(page - 1) })}
                  className="rounded-lg border border-ink/10 bg-white px-3 py-2 text-xs font-semibold hover:bg-paper"
                >
                  Previous
                </Link>
              ) : null}
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (num) => (
                  <Link
                    key={num}
                    href={buildOrdersHref(baseParams, { page: String(num) })}
                    className={`grid h-9 w-9 place-items-center rounded-lg text-sm font-semibold ${
                      num === page
                        ? "bg-brand text-white"
                        : "border border-ink/10 bg-white hover:bg-paper"
                    }`}
                  >
                    {num}
                  </Link>
                ),
              )}
              {page < totalPages ? (
                <Link
                  href={buildOrdersHref(baseParams, { page: String(page + 1) })}
                  className="rounded-lg border border-ink/10 bg-white px-3 py-2 text-xs font-semibold hover:bg-paper"
                >
                  Next
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </div>
    </main>
  );
}
