import { BadgeCheck, Leaf, Truck } from "lucide-react";
import CategorySection from "@/components/store/CategorySection";
import FeaturedProducts from "@/components/store/FeaturedProducts";
import HeroSection from "@/components/store/HeroSection";
import NewArrivals from "@/components/store/NewArrivals";
import ProductShowcaseSection from "@/components/store/ProductShowcaseSection";
import PromoBanner from "@/components/store/PromoBanner";
import Container from "@/components/ui/Container";
import { getHomeStorefrontData } from "@/lib/storefront-data";

const benefits = [
  {
    icon: Truck,
    title: "Easy delivery",
    description: "A smooth trip from us to you.",
  },
  {
    icon: BadgeCheck,
    title: "Thoughtfully picked",
    description: "A considered edit, not endless choice.",
  },
  {
    icon: Leaf,
    title: "Made to be kept",
    description: "Everyday pieces you’ll reach for again.",
  },
];

export default async function HomePage() {
  const storefront = await getHomeStorefrontData();

  return (
    <div className="overflow-hidden">
      <HeroSection />
      <CategorySection
        categories={storefront.categories}
        status={storefront.status}
      />
      <FeaturedProducts
        products={storefront.featuredProducts}
        status={storefront.status}
      />
      <ProductShowcaseSection
        id="best-sellers"
        eyebrow="Customer favorites"
        title="Best Sellers"
        description="Most purchased products based on real customer orders."
        viewAllHref="/products?sort=rating"
        badge="Best Seller"
        products={storefront.bestSellers}
        status={storefront.status}
        hideWhenEmpty
        backgroundClassName="bg-paper"
      />
      <ProductShowcaseSection
        id="special-offers"
        eyebrow="Limited-time savings"
        title="Special Offers"
        description="Current markdowns and discounted picks across the store."
        viewAllHref="/products?onSale=true&sort=discount"
        badge="Offer"
        products={storefront.specialOffers}
        status={storefront.status}
        hideWhenEmpty
        backgroundClassName="bg-white"
      />
      <PromoBanner />
      <NewArrivals
        products={storefront.newArrivals}
        status={storefront.status}
      />
      <ProductShowcaseSection
        id="trending"
        eyebrow="Community rated"
        title="Trending Products"
        description="Highly rated products with active customer reviews."
        viewAllHref="/products?sort=rating"
        badge="Trending"
        products={storefront.trendingProducts}
        status={storefront.status}
        hideWhenEmpty
        backgroundClassName="bg-white"
      />

      <section id="about" className="scroll-mt-40 py-14 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/65">
                A little about us
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
                Less scrolling.
                <br />
                More good things.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-ink/60 sm:text-base">
                We believe shopping can feel simple and personal. DashFlow
                brings together considered everyday finds, so choosing well
                feels easy.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {benefits.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-3xl border border-ink/5 bg-white p-5 sm:p-6"
                >
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-accent/60 text-brand">
                    <Icon aria-hidden="true" size={21} />
                  </span>
                  <h3 className="mt-5 font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink/55">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
