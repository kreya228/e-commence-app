import { connection } from "next/server";
import AdminProductForm from "@/components/admin/AdminProductForm";

export default async function NewAdminProductPage() {
  await connection();
  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-ink">Add Product</h1>
      <div className="mt-6">
        <AdminProductForm />
      </div>
    </main>
  );
}
