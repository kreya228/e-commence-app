import { z } from "zod";
import { isValidObjectId, Types } from "mongoose";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product, { type IProduct } from "@/models/Product";

const cartItemSchema = z.object({
  productId: z.string().refine(isValidObjectId, "Invalid product ID."),
  quantity: z.number().int().min(1).max(10000),
});

const cartPayloadSchema = z.object({
  items: z.array(cartItemSchema).max(100),
});

type LeanProduct = IProduct & { _id: Types.ObjectId };

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  if (!isValidObjectId(session.user.id)) return null;
  return session.user;
}

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const cart = await Cart.findOne({ user: user.id }).lean();
    const items = cart?.items ?? [];
    return Response.json({ items });
  } catch (error) {
    console.error("Unable to load cart.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json({ error: "Cart could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = cartPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid cart data." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const productIds = parsed.data.items.map((item) => item.productId);
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
    })
      .select("_id stock")
      .lean<LeanProduct[]>();
    const productsById = new Map(
      products.map((product) => [product._id.toString(), product]),
    );

    const merged = new Map<string, number>();
    const cart = await Cart.findOne({ user: user.id }).lean();
    for (const existing of cart?.items ?? []) {
      merged.set(existing.product.toString(), existing.quantity);
    }

    for (const incoming of parsed.data.items) {
      const product = productsById.get(incoming.productId);
      if (!product || product.stock < 1) continue;
      const quantity = Math.min(
        (merged.get(incoming.productId) ?? 0) + incoming.quantity,
        product.stock,
      );
      merged.set(incoming.productId, quantity);
    }

    await Cart.findOneAndUpdate(
      { user: user.id },
      {
        $set: {
          items: [...merged.entries()].map(([productId, quantity]) => ({
            product: productId,
            quantity,
          })),
        },
      },
      { upsert: true, new: true },
    );

    return Response.json({ message: "Cart synchronized." });
  } catch (error) {
    console.error("Unable to synchronize cart.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Cart could not be synchronized." },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const user = await requireUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    await connectToDatabase();
    await Cart.findOneAndUpdate(
      { user: user.id },
      { $set: { items: [] } },
      { upsert: true },
    );
    return Response.json({ message: "Cart cleared." });
  } catch (error) {
    console.error("Unable to clear cart.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json({ error: "Cart could not be cleared." }, { status: 500 });
  }
}
