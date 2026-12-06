import { isValidObjectId } from "mongoose";
import { getProductReviews } from "@/lib/product-details";

interface ReviewRouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  { params }: ReviewRouteContext,
) {
  const { id } = await params;

  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid product ID." }, { status: 400 });
  }

  if (!process.env.MONGODB_URI) {
    return Response.json(
      { error: "Review data is unavailable because MongoDB is not configured." },
      { status: 503 },
    );
  }

  try {
    const result = await getProductReviews(id);
    if (!result) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    return Response.json(result);
  } catch (error) {
    console.error("Unable to load product reviews.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Reviews could not be loaded right now." },
      { status: 500 },
    );
  }
}

export async function POST(
  _request: Request,
  { params }: ReviewRouteContext,
) {
  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid product ID." }, { status: 400 });
  }

  return Response.json(
    {
      error:
        "Review submission is unavailable until authenticated sessions and verified-purchase checks are implemented.",
    },
    { status: 501 },
  );
}
