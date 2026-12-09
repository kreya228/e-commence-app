/* eslint-disable react-hooks/error-boundaries */

import Link from "next/link";
import { connection } from "next/server";
import {
  CircleDollarSign,
  ShoppingBag,
  Package,
  Users,
  Clock3,
  CheckCircle2,
  Ban,
  RotateCcw,
  Truck,
  Cog,
} from "lucide-react";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import StatCard from "@/components/admin/StatCard";
import RevenueChart, { type RevenuePoint } from "@/components/admin/RevenueChart";
import RecentOrders, { type RecentOrderRow } from "@/components/admin/RecentOrders";
import TopSellingProducts, { type TopProductRow } from "@/components/admin/TopSellingProducts";
import {
  PAYMENT_STATUS_LABELS,
  resolvePaymentStatus,
} from "@/lib/orders/workflow";

type AdminPageProps = {
  searchParams: Promise<{ range?: string }>;
};

const rangeOptions = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "all", label: "All time" },
];

export default async function AdminPage({ searchParams }: AdminPageProps) {
  await connection();
  const params = await searchParams;
  const range = rangeOptions.some((option) => option.value === params.range)
    ? params.range!
    : "30";

  await connectToDatabase();

  try {
    const dateMatch =
      range === "all"
        ? {}
        : {
            $expr: {
              $gte: [
                "$createdAt",
                {
                  $dateSubtract: {
                    startDate: "$$NOW",
                    unit: "day",
                    amount: Number(range),
                  },
                },
              ],
            },
          };
    const [
      revenueResult,
      orderCount,
      productCount,
      userCount,
      statusCounts,
      recentOrders,
      dailyRevenue,
      monthlyRevenue,
      dailyOrders,
      topProducts,
      pendingReturnRequests,
    ] = await Promise.all([
      RevenueEntry.aggregate<{ total: number }>([
        { $match: dateMatch },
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
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments(),
      Order.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate("user", "name")
        .select("orderNumber user shippingAddress total paymentMethod paymentStatus status createdAt")
        .lean(),
      RevenueEntry.aggregate<{ _id: string; revenue: number }>([
        { $match: dateMatch },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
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
        { $sort: { _id: 1 } },
      ]),
      RevenueEntry.aggregate<{ _id: string; revenue: number }>([
        { $match: dateMatch },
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
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate<{ _id: string; orders: number }>([
        { $match: dateMatch },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate<{ _id: string; name: string; units: number; sales: number; image?: string }>([
        { $match: { status: { $nin: ["CANCELLED", "REFUNDED"] } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.product",
            name: { $first: "$items.productName" },
            units: { $sum: "$items.quantity" },
            sales: { $sum: { $multiply: ["$items.quantity", "$items.unitPrice"] } },
          },
        },
        { $sort: { units: -1, sales: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "products",
            localField: "_id",
            foreignField: "_id",
            as: "product",
          },
        },
        {
          $set: {
            image: { $arrayElemAt: ["$product.images", 0] },
          },
        },
        { $project: { name: 1, units: 1, sales: 1, image: 1 } },
      ]),
      Order.countDocuments({ "returnRequest.status": "PENDING" }),
    ]);

    const statusMap = Object.fromEntries(statusCounts.map((row) => [row._id, row.count]));
    const collectedRevenue = revenueResult[0]?.total ?? 0;
    const orderMap = Object.fromEntries(dailyOrders.map((row) => [row._id, row.orders]));
    const chartData: RevenuePoint[] = dailyRevenue.map((row) => ({
      date: row._id,
      revenue: row.revenue,
      orders: orderMap[row._id] ?? 0,
    }));

    for (const row of dailyOrders) {
      if (!chartData.some((point) => point.date === row._id)) {
        chartData.push({ date: row._id, revenue: 0, orders: row.orders });
      }
    }
    chartData.sort((a, b) => a.date.localeCompare(b.date));

    const recentRows: RecentOrderRow[] = recentOrders.map((order) => {
      const populatedUser =
        typeof order.user === "object" && order.user !== null && "name" in order.user
          ? (order.user as { name?: string }).name
          : undefined;
      const paymentStatus = PAYMENT_STATUS_LABELS[
        resolvePaymentStatus({
          paymentStatus: order.paymentStatus,
          status: order.status,
        })
      ] as "Collected" | "Pending" | "Refunded";
      return {
        id: order._id!.toString(),
        orderNumber: order.orderNumber,
        customerName:
          order.shippingAddress.fullName ||
          populatedUser ||
          "Customer",
        createdAt: order.createdAt
          ? new Date(order.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "-",
        total: order.total,
        paymentMethod: "COD",
        paymentStatus,
        status: order.status,
      };
    });

    const topRows: TopProductRow[] = topProducts.map((product) => ({
      id: product._id,
      name: product.name,
      image: product.image,
      units: product.units,
      sales: product.sales,
    }));

    return (
      <main className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/55">Overview</p>
              <h1 className="mt-1 text-3xl font-semibold text-ink">Dashboard</h1>
            </div>
            <nav className="flex w-fit rounded-xl border border-ink/10 bg-white p-1">
              {rangeOptions.map((option) => (
                <Link
                  key={option.value}
                  href={`/admin?range=${option.value}`}
                  className={`rounded-lg px-3 py-2 text-xs font-bold ${
                    range === option.value ? "bg-brand text-white" : "text-ink/55 hover:bg-paper"
                  }`}
                >
                  {option.label}
                </Link>
              ))}
            </nav>
          </div>

          <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Revenue" value={`$${collectedRevenue.toFixed(2)}`} icon={CircleDollarSign} accent />
            <StatCard title="Total Orders" value={orderCount} icon={ShoppingBag} />
            <StatCard title="Total Products" value={productCount} icon={Package} />
            <StatCard title="Total Users" value={userCount} icon={Users} />
            <StatCard title="Pending Orders" value={statusMap.PENDING ?? 0} icon={Clock3} />
            <StatCard title="Delivered Orders" value={statusMap.DELIVERED ?? 0} icon={CheckCircle2} />
            <StatCard title="Cancelled Orders" value={statusMap.CANCELLED ?? 0} icon={Ban} />
            <StatCard title="Refunded Orders" value={statusMap.REFUNDED ?? 0} icon={RotateCcw} />
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.7fr)]">
            <article className="rounded-2xl border border-ink/10 bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-ink">Revenue Analytics</h2>
                  <p className="mt-1 text-xs text-ink/45">Collected revenue and order count</p>
                </div>
                <p className="text-lg font-bold text-brand">${collectedRevenue.toFixed(2)}</p>
              </div>
              <RevenueChart data={chartData} />
              {monthlyRevenue.length > 0 ? (
                <div className="mt-4 border-t border-ink/8 pt-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink/45">Revenue by month</p>
                  <div className="flex flex-wrap gap-2">
                    {monthlyRevenue.map((row) => (
                      <span key={row._id} className="rounded-lg bg-paper px-3 py-2 text-xs font-semibold text-ink/70">
                        {row._id}: ${row.revenue.toFixed(2)}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </article>
            <TopSellingProducts products={topRows} />
          </section>

          <section className="mt-6 rounded-2xl border border-ink/10 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-ink">Order Statistics</h2>
              <Link href="/admin/orders" className="text-sm font-semibold text-brand hover:underline">Manage orders</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
              {[
                ["Total", orderCount, ShoppingBag],
                ["Pending", statusMap.PENDING ?? 0, Clock3],
                ["Confirmed", statusMap.CONFIRMED ?? 0, CheckCircle2],
                ["Processing", statusMap.PROCESSING ?? 0, Cog],
                ["Shipped", statusMap.SHIPPED ?? 0, Truck],
                ["Delivered", statusMap.DELIVERED ?? 0, CheckCircle2],
                ["Cancelled", statusMap.CANCELLED ?? 0, Ban],
                ["Return requests", pendingReturnRequests, RotateCcw],
              ].map(([label, value, Icon]) => {
                const StatusIcon = Icon as typeof ShoppingBag;
                return (
                  <div key={String(label)} className="rounded-xl bg-paper p-3">
                    <StatusIcon size={16} className="text-brand" />
                    <p className="mt-2 text-xl font-bold text-ink">{String(value)}</p>
                    <p className="mt-1 text-xs text-ink/50">{String(label)}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="mt-6">
            <RecentOrders orders={recentRows} />
          </div>
        </div>
      </main>
    );
  } catch (error) {
    console.error("Admin dashboard data error:", error);
    return (
      <main className="grid min-h-[60vh] place-items-center px-6">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-ink">Unable to load dashboard</h1>
          <p className="mt-2 text-sm text-ink/55">Database statistics could not be retrieved. Please try again.</p>
        </div>
      </main>
    );
  }
}
