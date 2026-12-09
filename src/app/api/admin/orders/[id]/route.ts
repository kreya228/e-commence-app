import { NextRequest, NextResponse } from "next/server";
import {
  markCodPaymentCollectedAction,
  requireAdminActor,
  reviewCancellationRequestAction,
  reviewReturnRequestAction,
  updateOrderStatusAction,
} from "@/lib/services/admin-orders";
import { getAdminOrderById } from "@/lib/orders/queries";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdminActor();
  if (!admin) {
    return NextResponse.json(
      { error: "Administrator authorization required." },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const order = await getAdminOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdminActor();
  if (!admin) {
    return NextResponse.json(
      { error: "Administrator authorization required." },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const action = body.action;
  if (action === "updateStatus") {
    const result = await updateOrderStatusAction({
      orderId: id,
      nextStatus: body.nextStatus as Parameters<typeof updateOrderStatusAction>[0]["nextStatus"],
      note: typeof body.note === "string" ? body.note : undefined,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (action === "collectPayment") {
    const result = await markCodPaymentCollectedAction({
      orderId: id,
      note: typeof body.note === "string" ? body.note : undefined,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (action === "reviewCancellation") {
    const result = await reviewCancellationRequestAction({
      orderId: id,
      decision: body.decision as "APPROVED" | "REJECTED",
      adminNote: typeof body.adminNote === "string" ? body.adminNote : undefined,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (action === "reviewReturn") {
    const result = await reviewReturnRequestAction({
      orderId: id,
      decision: body.decision as "APPROVED" | "REJECTED",
      adminNote: typeof body.adminNote === "string" ? body.adminNote : undefined,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  return NextResponse.json(
    { error: "Unsupported order action." },
    { status: 400 },
  );
}
