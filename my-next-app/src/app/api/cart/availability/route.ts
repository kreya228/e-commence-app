import { isValidObjectId, Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Product, { type IProduct } from "@/models/Product";

interface RequestedItem {
  productId: string;
  quantity: number;
}

type LeanProduct = IProduct & { _id: Types.ObjectId };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRequestedItem(value: unknown): value is RequestedItem {
  return (
    isRecord(value) &&
    typeof value.productId === "string" &&
    isValidObjectId(value.productId) &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1 &&
    value.quantity <= 10000
  );
}

function toCartItem(product: LeanProduct, quantity: number, available: boolean) {
  return {
    productId: product._id.toString(),
    name: product.name,
    category: product.category,
    brand: product.brand ?? "",
    price: product.price,
    image: product.images?.[0] ?? "",
    rating: product.rating ?? 0,
    numReviews: product.numReviews ?? 0,
    stock: product.stock,
    quantity,
    available,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    !isRecord(body) ||
    !Array.isArray(body.items) ||
    body.items.length < 1 ||
    body.items.length > 100 ||
    !body.items.every(isRequestedItem)
  ) {
    return Response.json(
      {
        error:
          "Provide between 1 and 100 cart items with a valid product ID and quantity.",
      },
      { status: 400 },
    );
  }

  const requestedItems = body.items;
  const productIds = requestedItems.map((item) => item.productId);
  if (new Set(productIds).size !== productIds.length) {
    return Response.json(
      { error: "A product may only appear once in the availability request." },
      { status: 400 },
    );
  }

  if (!process.env.MONGODB_URI) {
    return Response.json(
      { error: "Stock cannot be verified because MongoDB is not configured." },
      { status: 503 },
    );
  }

  try {
    await connectToDatabase();
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
    })
      .select("_id name category brand price images rating numReviews stock")
      .lean<LeanProduct[]>();
    const productsById = new Map(
      products.map((product) => [product._id.toString(), product]),
    );

    const results = requestedItems.map(({ productId, quantity }) => {
      const product = productsById.get(productId);
      if (!product) {
        return {
          status: "unavailable" as const,
          productId,
          error: "This product is no longer available.",
        };
      }

      if (product.stock < 1) {
        return {
          status: "unavailable" as const,
          productId,
          item: toCartItem(product, quantity, false),
          error: "This product is out of stock.",
        };
      }

      if (quantity > product.stock) {
        return {
          status: "quantity_exceeds_stock" as const,
          item: toCartItem(product, product.stock, true),
          error: `Only ${product.stock} item${product.stock === 1 ? "" : "s"} currently available.`,
        };
      }

      return {
        status: "available" as const,
        item: toCartItem(product, quantity, true),
      };
    });

    return Response.json({ results });
  } catch (error) {
    console.error("Unable to verify cart stock.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Stock could not be verified right now." },
      { status: 500 },
    );
  }
}
