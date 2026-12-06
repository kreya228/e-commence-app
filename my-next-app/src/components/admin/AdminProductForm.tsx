"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  saveAdminProduct,
  type ProductActionState,
} from "@/lib/services/admin-products";

export type AdminProductFormValue = {
  id?: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  discountPrice?: number;
  stock: number;
  rating: number;
  images: string[];
  isActive: boolean;
  featured: boolean;
};

const initialState: ProductActionState = { ok: false, message: "" };

export default function AdminProductForm({
  product,
}: {
  product?: AdminProductFormValue;
}) {
  const [state, formAction, pending] = useActionState(
    saveAdminProduct,
    initialState,
  );
  const router = useRouter();
  const [imageUrls, setImageUrls] = useState(product?.images.join("\n") ?? "");

  useEffect(() => {
    if (state.ok) {
      router.push("/admin/products");
      router.refresh();
    }
  }, [router, state.ok]);

  const fieldError = (name: string) =>
    state.fieldErrors?.[name]?.[0];

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {product?.id ? <input type="hidden" name="id" value={product.id} /> : null}
      <section className="space-y-5 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        {state.message ? (
          <p className={`rounded-xl px-4 py-3 text-sm ${state.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
            {state.message}
          </p>
        ) : null}

        <div>
          <label htmlFor="name" className="text-sm font-semibold">Product name</label>
          <input id="name" name="name" required defaultValue={product?.name} className="mt-2 w-full rounded-xl border border-ink/10 px-4 py-3 outline-none focus:border-brand" />
          {fieldError("name") ? <p className="mt-1 text-xs text-rose-600">{fieldError("name")}</p> : null}
        </div>

        <div>
          <label htmlFor="description" className="text-sm font-semibold">Description</label>
          <textarea id="description" name="description" required rows={6} defaultValue={product?.description} className="mt-2 w-full resize-y rounded-xl border border-ink/10 px-4 py-3 outline-none focus:border-brand" />
          {fieldError("description") ? <p className="mt-1 text-xs text-rose-600">{fieldError("description")}</p> : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="text-sm font-semibold">Category</label>
            <input id="category" name="category" required defaultValue={product?.category} className="mt-2 w-full rounded-xl border border-ink/10 px-4 py-3 outline-none focus:border-brand" />
            {fieldError("category") ? <p className="mt-1 text-xs text-rose-600">{fieldError("category")}</p> : null}
          </div>
          <div>
            <label htmlFor="brand" className="text-sm font-semibold">Brand</label>
            <input id="brand" name="brand" defaultValue={product?.brand} className="mt-2 w-full rounded-xl border border-ink/10 px-4 py-3 outline-none focus:border-brand" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="price" className="text-sm font-semibold">Price</label>
            <input id="price" name="price" type="number" min="0" step="0.01" required defaultValue={product?.price} className="mt-2 w-full rounded-xl border border-ink/10 px-4 py-3" />
            {fieldError("price") ? <p className="mt-1 text-xs text-rose-600">{fieldError("price")}</p> : null}
          </div>
          <div>
            <label htmlFor="discountPrice" className="text-sm font-semibold">Discount price</label>
            <input id="discountPrice" name="discountPrice" type="number" min="0" step="0.01" defaultValue={product?.discountPrice} className="mt-2 w-full rounded-xl border border-ink/10 px-4 py-3" />
            {fieldError("discountPrice") ? <p className="mt-1 text-xs text-rose-600">{fieldError("discountPrice")}</p> : null}
          </div>
          <div>
            <label htmlFor="stock" className="text-sm font-semibold">Stock</label>
            <input id="stock" name="stock" type="number" min="0" step="1" required defaultValue={product?.stock ?? 0} className="mt-2 w-full rounded-xl border border-ink/10 px-4 py-3" />
            {fieldError("stock") ? <p className="mt-1 text-xs text-rose-600">{fieldError("stock")}</p> : null}
          </div>
        </div>

        <div>
          <label htmlFor="rating" className="text-sm font-semibold">Rating (0-5)</label>
          <input id="rating" name="rating" type="number" min="0" max="5" step="0.1" defaultValue={product?.rating ?? 0} className="mt-2 w-full rounded-xl border border-ink/10 px-4 py-3 sm:w-40" />
        </div>
      </section>

      <aside className="space-y-5">
        <section className="rounded-2xl border border-ink/10 bg-white p-5">
          <label htmlFor="status" className="text-sm font-semibold">Status</label>
          <select id="status" name="status" defaultValue={product?.isActive === false ? "INACTIVE" : "ACTIVE"} className="mt-2 w-full rounded-xl border border-ink/10 px-4 py-3">
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <label className="mt-5 flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" name="featured" defaultChecked={product?.featured} className="h-4 w-4 accent-brand" />
            Featured product
          </label>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-white p-5">
          <label htmlFor="images" className="text-sm font-semibold">Image URLs</label>
          <p className="mt-1 text-xs text-ink/45">One HTTP(S) URL per line. No image upload provider is configured.</p>
          <textarea id="images" name="images" rows={5} value={imageUrls} onChange={(event) => setImageUrls(event.target.value)} className="mt-3 w-full rounded-xl border border-ink/10 px-3 py-2 text-xs" />
          {fieldError("images") ? <p className="mt-1 text-xs text-rose-600">{fieldError("images")}</p> : null}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {imageUrls.split(/\r?\n/).map((url) => url.trim()).filter(Boolean).slice(0, 6).map((url) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={url} src={url} alt="" className="h-20 w-full rounded-lg object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />
            ))}
          </div>
        </section>

        <button type="submit" disabled={pending} className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Saving..." : product?.id ? "Save changes" : "Add product"}
        </button>
      </aside>
    </form>
  );
}
