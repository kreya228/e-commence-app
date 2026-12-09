import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductGrid from "@/components/store/ProductGrid";
import Container from "@/components/ui/Container";
import { formatPrice } from "@/lib/pricing";
import type { ProductDetailsData } from "@/lib/product-details";

interface RelatedProductsProps {
  products: ProductDetailsData["relatedProducts"];
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 border-t border-ink/10 bg-white py-14">
      <Container>
        <div className="mb-8 flex items-end justify-between gap-4">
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
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>

        <ProductGrid
          columns={4}
          products={products.map((product) => ({
            id: product.id,
            name: product.name,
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
            href: `/products/${product.id}`,
          }))}
        />
      </Container>
    </section>
  );
}
