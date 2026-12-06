import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import type {
  StorefrontProduct,
  StorefrontStatus,
} from "@/lib/storefront-data";

interface NewArrivalsProps {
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

export default function NewArrivals({ products, status }: NewArrivalsProps) {
  return (
    <section
      id="new-arrivals"
      className="scroll-mt-40 bg-[#f0eee7] py-14 sm:py-20"
    >
      <Container>
        <SectionHeading
          eyebrow="Fresh in store"
          title="Just found their way here."
          description="Recently added products from the catalog."
          action={
            <Link
              href="/products?sort=newest"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand transition hover:gap-3"
            >
              View all <ArrowRight aria-hidden="true" size={16} />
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
                badge="New"
                href={`/products/${product.id}`}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-ink/15 bg-white/70 px-5 py-8 text-center text-sm text-ink/60">
            {status === "unconfigured"
              ? "Set MONGODB_URI in .env.local to load new arrivals."
              : status === "error"
                ? "New arrivals could not be loaded right now."
                : "New products will appear here when they are added to the catalog."}
          </p>
        )}
      </Container>
    </section>
  );
}
