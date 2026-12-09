import Link from "next/link";
import ProductCard from "@/components/store/ProductCard";
import Container from "@/components/ui/Container";
import type { ProductDetailsData } from "@/lib/product-details";

interface RelatedProductsProps {
  products: ProductDetailsData["relatedProducts"];
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 border-t border-ink/10 py-12">
      <Container>
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">
              More to explore
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-brand sm:text-3xl">
              Related products
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-brand underline decoration-brand/30 underline-offset-4"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              brand={product.brand}
              category={product.category}
              image={product.images[0]}
              imageAlt={product.name}
              price={formatPrice(product.price)}
              priceValue={product.price}
              stock={product.stock}
              rating={product.rating.toFixed(1)}
              reviewCount={product.numReviews}
              href={`/products/${product.id}`}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
