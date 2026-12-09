import ProductShowcaseSection from "@/components/store/ProductShowcaseSection";
import type {
  StorefrontProduct,
  StorefrontStatus,
} from "@/lib/storefront-data";

interface FeaturedProductsProps {
  products: StorefrontProduct[];
  status: StorefrontStatus;
}

export default function FeaturedProducts({
  products,
  status,
}: FeaturedProductsProps) {
  return (
    <ProductShowcaseSection
      id="featured"
      eyebrow="The well-loved edit"
      title="Featured Products"
      description="Hand-picked highlights and top-rated essentials from our catalog."
      viewAllHref="/products?sort=featured"
      viewAllLabel="View all products"
      badge="Featured"
      products={products}
      status={status}
      hideWhenEmpty={false}
      emptyMessage="Featured products will appear here when the catalog has active items."
      backgroundClassName="bg-white"
    />
  );
}
