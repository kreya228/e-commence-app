import { NextRequest, NextResponse } from "next/server";
import { requireAdminActor } from "@/lib/services/admin-orders";
import { getAdminOrders } from "@/lib/orders/queries";

export async function GET(request: NextRequest) {
  const admin = await requireAdminActor();
  if (!admin) {
    return NextResponse.json(
      { error: "Administrator authorization required." },
      { status: 403 },
    );
  }

  const { searchParams } = request.nextUrl;
  const result = await getAdminOrders({
    search: searchParams.get("search") ?? undefined,
    orderStatus: searchParams.get("orderStatus") ?? undefined,
    paymentStatus: searchParams.get("paymentStatus") ?? undefined,
    requestFilter: searchParams.get("requestFilter") ?? undefined,
    dateFrom: searchParams.get("dateFrom") ?? undefined,
    dateTo: searchParams.get("dateTo") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    page: Number(searchParams.get("page")) || 1,
    perPage: Number(searchParams.get("perPage")) || 12,
  });

  return NextResponse.json(result);
}
