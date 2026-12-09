import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

const patchSchema = z.object({
  quantity: z.number().int().min(1).max(10000),
});

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id || !isValidObjectId(session.user.id)) return null;
  return session.user;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ itemId: string }> },
) {
  const user = await requireUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const { itemId } = await context.params;
  if (!isValidObjectId(itemId)) {
    return Response.json({ error: "Invalid product ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid quantity." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const product = await Product.findOne({ _id: itemId, isActive: true })
      .select("_id stock")
      .lean();
    if (!product) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }
    if (product.stock < 1) {
      return Response.json({ error: "Product is out of stock." }, { status: 409 });
    }

    const quantity = Math.min(parsed.data.quantity, product.stock);
    const cart = await Cart.findOne({ user: user.id });
    if (!cart) {
      await Cart.create({
        user: user.id,
        items: [{ product: itemId, quantity }],
      });
    } else {
      const existing = cart.items.find(
        (item) => item.product.toString() === itemId,
      );
      if (existing) {
        existing.quantity = quantity;
      } else {
        cart.items.push({ product: product._id, quantity });
      }
      await cart.save();
    }

    return Response.json({
      message: "Cart item updated.",
      quantity,
      stock: product.stock,
    });
  } catch (error) {
    console.error("Unable to update cart item.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Cart item could not be updated." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ itemId: string }> },
) {
  const user = await requireUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const { itemId } = await context.params;
  if (!isValidObjectId(itemId)) {
    return Response.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    await Cart.findOneAndUpdate(
      { user: user.id },
      { $pull: { items: { product: itemId } } },
    );
    return Response.json({ message: "Cart item removed." });
  } catch (error) {
    console.error("Unable to remove cart item.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Cart item could not be removed." },
      { status: 500 },
    );
  }
}
