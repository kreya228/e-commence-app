import { notFound } from "next/navigation";
import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import AdminProductForm from "@/components/admin/AdminProductForm";

export default async function EditAdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  await connectToDatabase();
  const product = await Product.findById(id).lean();
  if (!product) notFound();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-ink">Edit Product</h1>
      <div className="mt-6">
        <AdminProductForm
          product={{
            id: product._id!.toString(),
            name: product.name,
            description: product.description,
            category: product.category,
            brand: product.brand ?? "",
            price: product.price,
            discountPrice: product.discountPrice,
            stock: product.stock,
            rating: product.rating,
            images: product.images ?? [],
            isActive: product.isActive,
            featured: product.featured ?? false,
          }}
        />
      </div>
    </main>
  );
}
