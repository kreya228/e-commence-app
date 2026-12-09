import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowUpDown,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  UserPlus,
  Users,
} from "lucide-react";
import { auth } from "@/auth";
import StatCard from "@/components/admin/StatCard";
import { getAdminCustomers } from "@/lib/services/admin-customers";
import { requireAdminActor } from "@/lib/services/admin-orders";

type CustomersSearchParams = Promise<{
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
  page?: string;
}>;

function buildCustomersHref(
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
  return qs ? `/admin/customers?${qs}` : "/admin/customers";
}

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: CustomersSearchParams;
}) {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login");
  const admin = await requireAdminActor();
  if (!admin) redirect("/account");

  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const { rows: customers, total, totalPages, stats } = await getAdminCustomers({
    search: params.search,
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    sort: params.sort,
    page,
    perPage: 12,
  });

  const baseParams = {
    search: params.search,
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    sort: params.sort,
  };

  const hasActiveFilters = Boolean(
    params.search ||
      params.dateFrom ||
      params.dateTo ||
      (params.sort && params.sort !== "newest"),
  );

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/55">
            Directory
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-ink">Customers</h1>
          <p className="mt-1 text-sm text-ink/55">
            {total} {total === 1 ? "customer" : "customers"} matching current filters
          </p>
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Customers"
            value={stats.totalCustomers}
            icon={Users}
            accent
          />
          <StatCard
            title="New Customers (30d)"
            value={stats.newCustomers}
            icon={UserPlus}
          />
          <StatCard
            title="Customers with Orders"
            value={stats.customersWithOrders}
            icon={ShoppingBag}
          />
        </section>

        <form
          method="GET"
          action="/admin/customers"
          className="mt-6 rounded-2xl border border-ink/10 bg-white p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative sm:col-span-2">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"
              />
              <input
                name="search"
                defaultValue={params.search ?? ""}
                placeholder="Search by customer name or email..."
                className="w-full rounded-xl border border-ink/10 py-2.5 pl-10 pr-4 text-sm focus:border-brand focus:outline-none"
              />
            </div>

            <input
              type="date"
              name="dateFrom"
              defaultValue={params.dateFrom ?? ""}
              aria-label="Registered from date"
              className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            />

            <input
              type="date"
              name="dateTo"
              defaultValue={params.dateTo ?? ""}
              aria-label="Registered to date"
              className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            />

            <div className="flex items-center gap-2">
              <ArrowUpDown size={15} className="shrink-0 text-ink/45" />
              <select
                name="sort"
                defaultValue={params.sort ?? "newest"}
                aria-label="Sort customers"
                className="w-full rounded-xl border border-ink/10 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
              >
                <option value="newest">Newest customers</option>
                <option value="oldest">Oldest customers</option>
                <option value="orders-desc">Most orders</option>
                <option value="spending-desc">Highest spending</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-ink/8 pt-3">
            {hasActiveFilters ? (
              <Link
                href="/admin/customers"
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
        </form>

        <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white">
          {customers.length === 0 ? (
            <div className="grid min-h-48 place-items-center px-6 py-12 text-center text-sm text-ink/50">
              No customers match these filters.
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[920px] text-left text-sm">
                  <thead className="bg-paper/60 text-xs uppercase tracking-wider text-ink/45">
                    <tr>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Registered</th>
                      <th className="px-5 py-3">Total Orders</th>
                      <th className="px-5 py-3">Total Spending</th>
                      <th className="px-5 py-3">Latest Order</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {customers.map((customer) => (
                      <tr key={customer.id} className="hover:bg-paper/30">
                        <td className="px-5 py-4 font-semibold text-ink">
                          {customer.name}
                        </td>
                        <td className="px-5 py-4 text-ink/65">
                          {customer.email}
                        </td>
                        <td className="px-5 py-4 text-ink/55">
                          {customer.createdAt
                            ? new Date(customer.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-5 py-4 font-semibold">
                          {customer.totalOrders}
                        </td>
                        <td className="px-5 py-4 font-semibold text-brand">
                          ${customer.totalSpending.toFixed(2)}
                        </td>
                        <td className="px-5 py-4 text-ink/55">
                          {customer.latestOrderDate
                            ? new Date(
                                customer.latestOrderDate,
                              ).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            {customer.accountStatus}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            href={`/admin/customers/${customer.id}`}
                            className="inline-flex rounded-lg border border-brand/20 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand/5"
                          >
                            View Profile
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-ink/8 md:hidden">
                {customers.map((customer) => (
                  <div key={customer.id} className="space-y-2.5 p-4 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-ink">{customer.name}</p>
                        <p className="text-xs text-ink/55">{customer.email}</p>
                      </div>
                      <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        {customer.accountStatus}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-ink/65">
                      <span>Orders: {customer.totalOrders}</span>
                      <span>Spending: ${customer.totalSpending.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 text-xs text-ink/55">
                      <span>
                        Joined{" "}
                        {customer.createdAt
                          ? new Date(customer.createdAt).toLocaleDateString()
                          : "—"}
                      </span>
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="font-semibold text-brand hover:underline"
                      >
                        View Profile →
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
            aria-label="Customers pagination"
            className="mt-5 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-xs text-ink/55">
              Page {page} of {totalPages}
            </p>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (num) => (
                  <Link
                    key={num}
                    href={buildCustomersHref(baseParams, { page: String(num) })}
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
            </div>
          </nav>
        ) : null}
      </div>
    </main>
  );
}
