export type TopProductRow = {
  id: string;
  name: string;
  image?: string;
  units: number;
  sales: number;
};

export default function TopSellingProducts({ products }: { products: TopProductRow[] }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white">
      <div className="border-b border-ink/10 px-5 py-4">
        <h2 className="font-semibold text-ink">Top-Selling Products</h2>
      </div>
      {products.length === 0 ? (
        <div className="grid h-44 place-items-center text-sm text-ink/50">No qualifying product sales.</div>
      ) : (
        <div className="divide-y divide-ink/8">
          {products.map((product, index) => (
            <div key={product.id} className="flex items-center gap-3 px-5 py-4">
              <span className="w-5 text-xs font-bold text-ink/35">{index + 1}</span>
              {product.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
              ) : (
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-sand text-xs font-bold text-brand">N/A</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
                <p className="mt-1 text-xs text-ink/50">{product.units} units sold</p>
              </div>
              <p className="text-sm font-bold text-brand">${product.sales.toFixed(2)}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
