import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import { connection } from "next/server";
import Link from "next/link";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

type ProductSearchParams = Promise<{
  search?: string;
  category?: string;
  status?: string;
  sort?: string;
  page?: string;
}>;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: ProductSearchParams;
}) {
  await connection();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const perPage = 12;
  await connectToDatabase();

  const query: Record<string, unknown> = {};
  if (params.search?.trim()) {
    query.$text = { $search: params.search.trim() };
  }
  if (params.category) query.category = params.category;
  if (params.status === "ACTIVE") query.isActive = true;
  if (params.status === "INACTIVE") query.isActive = false;

  const sort: Record<string, 1 | -1> =
    params.sort === "price-asc"
      ? { price: 1 }
      : params.sort === "price-desc"
        ? { price: -1 }
        : { createdAt: -1 };

  const [products, total, categories] = await Promise.all([
    Product.find(query)
      .sort(sort)
      .skip((page - 1) * perPage)
      .limit(perPage)
      .lean(),
    Product.countDocuments(query),
    Product.distinct("category"),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/55">Catalog</p>
          <h1 className="mt-1 text-3xl font-semibold text-ink">Products</h1>
        </div>
        <Link href="/admin/products/new" className="rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white">
          Add Product
        </Link>
      </div>

      <form className="mt-6 grid gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(180px,1fr)_180px_160px_160px]">
        <input name="search" defaultValue={params.search} placeholder="Search products..." className="rounded-xl border border-ink/10 px-4 py-2.5 text-sm" />
        <select name="category" defaultValue={params.category} className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm">
          <option value="">All categories</option>
          {categories.filter((category): category is string => typeof category === "string").sort().map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <select name="status" defaultValue={params.status} className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm">
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        <select name="sort" defaultValue={params.sort} className="rounded-xl border border-ink/10 px-3 py-2.5 text-sm">
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low</option>
          <option value="price-desc">Price: high</option>
        </select>
        <button type="submit" className="rounded-xl border border-ink/10 px-4 py-2.5 text-sm font-semibold lg:col-span-4">Apply filters</button>
      </form>

      <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {products.length === 0 ? (
          <div className="grid h-48 place-items-center text-sm text-ink/50">No products match these filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-paper/60 text-xs uppercase tracking-wider text-ink/45">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8">
                {products.map((product) => (
                  <tr key={product._id!.toString()} className="hover:bg-paper/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={product.images[0]} alt="" className="h-12 w-12 rounded-xl object-cover" />
                        ) : (
                          <div className="grid h-12 w-12 place-items-center rounded-xl bg-sand text-xs">N/A</div>
                        )}
                        <div>
                          <p className="font-semibold">{product.name}</p>
                          <p className="mt-1 text-xs text-ink/45">{product.brand || "No brand"}{product.featured ? " · Featured" : ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{product.category}</td>
                    <td className="px-5 py-4">
                      {product.discountPrice !== undefined && product.discountPrice < product.price ? (
                        <><span className="font-semibold">${product.discountPrice.toFixed(2)}</span><span className="ml-2 text-xs text-ink/40 line-through">${product.price.toFixed(2)}</span></>
                      ) : (
                        <span className="font-semibold">${product.price.toFixed(2)}</span>
                      )}
                    </td>
                    <td className="px-5 py-4">{product.stock}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${product.isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-3">
                        <Link href={`/admin/products/${product._id!.toString()}/edit`} className="font-semibold text-brand hover:underline">Edit</Link>
                        <DeleteProductButton productId={product._id!.toString()} productName={product.name} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {totalPages > 1 ? (
        <nav className="mt-5 flex justify-end gap-2">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
            <Link
              key={number}
              href={`/admin/products?page=${number}${params.search ? `&search=${encodeURIComponent(params.search)}` : ""}${params.category ? `&category=${encodeURIComponent(params.category)}` : ""}${params.status ? `&status=${params.status}` : ""}${params.sort ? `&sort=${params.sort}` : ""}`}
              className={`grid h-9 w-9 place-items-center rounded-lg text-sm font-semibold ${number === page ? "bg-brand text-white" : "border border-ink/10 bg-white"}`}
            >
              {number}
            </Link>
          ))}
        </nav>
      ) : null}
    </main>
  );
}
