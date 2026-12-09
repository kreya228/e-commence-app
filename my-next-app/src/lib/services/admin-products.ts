"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Types } from "mongoose";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";

export type ProductActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

const productSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(5000),
    category: z.string().trim().min(1).max(80),
    brand: z.string().trim().max(80).optional(),
    price: z.coerce.number().finite().min(0),
    discountPrice: z
      .union([z.literal(""), z.coerce.number().finite().min(0)])
      .optional(),
    stock: z.coerce.number().int().min(0),
    rating: z.coerce.number().finite().min(0).max(5).optional(),
    images: z.string().trim().max(5000),
    status: z.enum(["ACTIVE", "INACTIVE"]),
    featured: z.enum(["on", ""]).optional(),
  })
  .superRefine((value, ctx) => {
    if (
      value.discountPrice !== "" &&
      value.discountPrice !== undefined &&
      value.discountPrice > value.price
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["discountPrice"],
        message: "Discount price cannot exceed the regular price.",
      });
    }
  });

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return null;
  }
  await connectToDatabase();
  return session;
}

export async function saveAdminProduct(
  _previous: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  if (!(await requireAdmin())) {
    return { ok: false, message: "Administrator authorization required." };
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    category: formData.get("category"),
    brand: formData.get("brand") || undefined,
    price: formData.get("price"),
    discountPrice: formData.get("discountPrice") || "",
    stock: formData.get("stock"),
    rating: formData.get("rating") || undefined,
    images: formData.get("images") || "",
    status: formData.get("status"),
    featured: formData.get("featured") ? "on" : "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const imageLines = parsed.data.images
    .split(/\r?\n/)
    .map((image) => image.trim())
    .filter(Boolean);

  if (imageLines.length > 0) {
    for (const image of imageLines) {
      try {
        const url = new URL(image);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          throw new Error("Invalid protocol");
        }
      } catch {
        return {
          ok: false,
          message: "Product images must be valid HTTP(S) URLs.",
          fieldErrors: { images: ["Enter one valid image URL per line."] },
        };
      }
    }
  }

  const id = String(formData.get("id") || "");
  if (id && !Types.ObjectId.isValid(id)) {
    return { ok: false, message: "Invalid product identifier." };
  }

  const baseSlug = slugify(parsed.data.name);
  if (!baseSlug) {
    return {
      ok: false,
      message: "Product name cannot produce a valid slug.",
      fieldErrors: { name: ["Use letters or numbers in the product name."] },
    };
  }

  let slug = baseSlug;
  let suffix = 2;
  while (
    await Product.exists({
      slug,
      ...(id ? { _id: { $ne: new Types.ObjectId(id) } } : {}),
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const values = {
    name: parsed.data.name,
    description: parsed.data.description,
    category: parsed.data.category,
    brand: parsed.data.brand || undefined,
    price: parsed.data.price,
    discountPrice:
      parsed.data.discountPrice === "" || parsed.data.discountPrice === undefined
        ? undefined
        : parsed.data.discountPrice,
    stock: parsed.data.stock,
    rating: parsed.data.rating ?? 0,
    slug,
    featured: parsed.data.featured === "on",
    isActive: parsed.data.status === "ACTIVE",
    images: imageLines,
  };

  if (id) {
    await Product.findByIdAndUpdate(id, { $set: values }, { runValidators: true });
  } else {
    await Product.create(values);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
  revalidatePath("/admin");

  return {
    ok: true,
    message: id ? "Product updated successfully." : "Product created successfully.",
  };
}

export async function deleteAdminProduct(
  productId: string,
): Promise<ProductActionState> {
  if (!(await requireAdmin())) {
    return { ok: false, message: "Administrator authorization required." };
  }
  if (!Types.ObjectId.isValid(productId)) {
    return { ok: false, message: "Invalid product identifier." };
  }

  await Product.findByIdAndUpdate(productId, {
    $set: { isActive: false, featured: false },
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
  revalidatePath("/admin");

  return {
    ok: true,
    message: "Product removed from the storefront. Order history was preserved.",
  };
}
