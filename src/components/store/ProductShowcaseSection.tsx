import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductGrid from "@/components/store/ProductGrid";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { formatPrice } from "@/lib/pricing";
import type {
  StorefrontProduct,
  StorefrontStatus,
} from "@/lib/storefront-data";

interface ProductShowcaseSectionProps {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  viewAllHref: string;
  viewAllLabel?: string;
  badge?: string;
  products: StorefrontProduct[];
  status: StorefrontStatus;
  emptyMessage?: string;
  hideWhenEmpty?: boolean;
  backgroundClassName?: string;
}

export default function ProductShowcaseSection({
  id,
  eyebrow,
  title,
  description,
  viewAllHref,
  viewAllLabel = "View all",
  badge,
  products,
  status,
  emptyMessage,
  hideWhenEmpty = true,
  backgroundClassName = "bg-white",
}: ProductShowcaseSectionProps) {
  if (hideWhenEmpty && products.length === 0) {
    return null;
  }

  return (
    <section
      id={id}
      className={`scroll-mt-40 py-14 sm:py-20 ${backgroundClassName}`}
    >
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={
            <Link
              href={viewAllHref}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand transition hover:gap-3"
            >
              {viewAllLabel} <ArrowRight aria-hidden="true" size={16} />
            </Link>
          }
        />

        {products.length > 0 ? (
          <ProductGrid
            columns={4}
            products={products.map((product) => ({
              id: product.id,
              name: product.name,
              description: product.description,
              brand: product.brand,
              category: product.category,
              image: product.images[0],
              images: product.images,
              imageAlt: product.name,
              price: formatPrice(product.price),
              priceValue: product.price,
              discountPriceValue: product.discountPrice,
              stock: product.stock,
              rating: product.rating.toFixed(1),
              reviewCount: product.numReviews,
              badge,
              href: `/products/${product.id}`,
            }))}
          />
        ) : (
          <p className="rounded-2xl border border-dashed border-ink/15 bg-paper px-5 py-8 text-center text-sm text-ink/60">
            {status === "unconfigured"
              ? "Set MONGODB_URI in .env.local to load products."
              : status === "error"
                ? "Products could not be loaded right now."
                : emptyMessage ?? "Products will appear here when added."}
          </p>
        )}
      </Container>
    </section>
  );
}
