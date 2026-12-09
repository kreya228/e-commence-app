import ProductCard, {
  type ProductCardProps,
} from "@/components/store/ProductCard";

interface ProductGridProps {
  products: ProductCardProps[];
  columns?: 4 | 5;
  layout?: "grid" | "list";
}

export default function ProductGrid({
  products,
  columns = 4,
  layout = "grid",
}: ProductGridProps) {
  if (layout === "list") {
    return (
      <div className="space-y-4">
        {products.map((product, index) => (
          <ProductCard
            key={product.id ?? `${product.name}-${index}`}
            {...product}
            layout="list"
          />
        ))}
      </div>
    );
  }

  const gridClasses =
    columns === 5
      ? "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5"
      : "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4";

  return (
    <div className={gridClasses}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id ?? `${product.name}-${index}`}
          {...product}
          layout="grid"
        />
      ))}
    </div>
  );
}
