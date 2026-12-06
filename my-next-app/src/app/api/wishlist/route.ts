import { z } from "zod";
import { isValidObjectId } from "mongoose";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import Product from "@/models/Product";

const wishlistSchema = z.object({
  productIds: z.array(
    z.string().refine(isValidObjectId, "Invalid product ID."),
  ).max(200),
});

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id || !isValidObjectId(session.user.id)) return null;
  return session.user;
}

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  await connectToDatabase();
  const dbUser = await User.findById(user.id).select("wishlist").lean();
  return Response.json({
    productIds: (dbUser?.wishlist ?? []).map((id) => id.toString()),
  });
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

  const parsed = wishlistSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid wishlist data." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const products = await Product.find({
      _id: { $in: parsed.data.productIds },
      isActive: true,
    }).select("_id").lean();
    await User.findByIdAndUpdate(user.id, {
      $set: {
        wishlist: products.map((product) => product._id),
      },
    });
    return Response.json({ message: "Wishlist synchronized." });
  } catch (error) {
    console.error("Unable to synchronize wishlist.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Wishlist could not be synchronized." },
      { status: 500 },
    );
  }
}
