import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CategoryCard from "@/components/store/CategoryCard";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import type {
  StorefrontCategory,
  StorefrontStatus,
} from "@/lib/storefront-data";

interface CategorySectionProps {
  categories: StorefrontCategory[];
  status: StorefrontStatus;
}

export default function CategorySection({
  categories,
  status,
}: CategorySectionProps) {
  return (
    <section id="categories" className="scroll-mt-40 py-14 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Find your corner"
          title="Shop by Category"
          description="Browse categories from our current product collection."
          action={
            <Link
              href="/products"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand transition hover:gap-3"
            >
              View all <ArrowRight aria-hidden="true" size={16} />
            </Link>
          }
        />
        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.name}
                name={category.name}
                detail={`${category.productCount} ${category.productCount === 1 ? "product" : "products"}`}
                image={category.image ?? "/images/product-placeholder.svg"}
                imageAlt={`${category.name} products`}
                href={`/products?category=${encodeURIComponent(category.name)}`}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-ink/15 bg-white/70 px-5 py-8 text-center text-sm text-ink/60">
            {status === "unconfigured"
              ? "Add MONGODB_URI to .env.local to load product categories."
              : status === "error"
                ? "Categories could not be loaded. Please try again later."
                : "Categories will appear when products are added to the catalog."}
          </p>
        )}
      </Container>
    </section>
  );
}
