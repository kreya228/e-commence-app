import ProductShowcaseSection from "@/components/store/ProductShowcaseSection";
import type {
  StorefrontProduct,
  StorefrontStatus,
} from "@/lib/storefront-data";

interface NewArrivalsProps {
  products: StorefrontProduct[];
  status: StorefrontStatus;
}

export default function NewArrivals({ products, status }: NewArrivalsProps) {
  return (
    <ProductShowcaseSection
      id="new-arrivals"
      eyebrow="Fresh in store"
      title="New Arrivals"
      description="Recently added products from our latest catalog drop."
      viewAllHref="/products?sort=newest"
      viewAllLabel="View all"
      badge="New"
      products={products}
      status={status}
      hideWhenEmpty={false}
      emptyMessage="New products will appear here when they are added to the catalog."
      backgroundClassName="bg-[#f0eee7]"
    />
  );
}
