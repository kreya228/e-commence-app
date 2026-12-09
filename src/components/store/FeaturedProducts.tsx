import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import type {
  StorefrontProduct,
  StorefrontStatus,
} from "@/lib/storefront-data";

interface FeaturedProductsProps {
  products: StorefrontProduct[];
  status: StorefrontStatus;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function FeaturedProducts({
  products,
  status,
}: FeaturedProductsProps) {
  return (
    <section id="featured" className="scroll-mt-40 bg-white py-14 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="The well-loved edit"
          title="Customer favorites."
          description="Top-rated products from the current catalog."
          action={
            <Link
              href="/products?sort=rating"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand transition hover:gap-3"
            >
              View all products <ArrowRight aria-hidden="true" size={16} />
            </Link>
          }
        />
        {products.length > 0 ? (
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
                badge="Featured"
                href={`/products/${product.id}`}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-ink/15 bg-paper px-5 py-8 text-center text-sm text-ink/60">
            {status === "unconfigured"
              ? "Set MONGODB_URI in .env.local to load featured products."
              : status === "error"
                ? "Featured products could not be loaded right now."
                : "Featured products will appear here when the catalog has active items."}
          </p>
        )}
      </Container>
    </section>
  );
}
