import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import Container from "@/components/ui/Container";
import ProductGallery from "@/components/store/ProductGallery";
import ProductInformation from "@/components/store/ProductInformation";
import RelatedProducts from "@/components/store/RelatedProducts";
import ReviewForm from "@/components/store/ReviewForm";
import ReviewList from "@/components/store/ReviewList";
import { getDiscountPercentage } from "@/lib/pricing";
import { getProductDetails } from "@/lib/product-details";

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

function ProductDetailsLoading() {
  return (
    <main className="py-10 sm:py-14">
      <Container>
        <div className="mb-6 h-6 w-40 animate-pulse rounded bg-sand" />
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="aspect-square animate-pulse rounded-3xl bg-sand" />
          <div className="h-[34rem] animate-pulse rounded-3xl bg-sand" />
        </div>
      </Container>
    </main>
  );
}

async function ProductDetailsContent({ params }: ProductDetailsPageProps) {
  await connection();
  const { id } = await params;

  if (!isValidObjectId(id)) {
    notFound();
  }

  if (!process.env.MONGODB_URI) {
    return (
      <main className="py-10 sm:py-14">
        <Container>
          <p
            role="status"
            className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950"
          >
            Product details are unavailable because{" "}
            <code>MONGODB_URI</code> is not configured. Add it to{" "}
            <code>.env.local</code> to load products from your database.
          </p>
        </Container>
      </main>
    );
  }

  let product;
  try {
    product = await getProductDetails(id);
  } catch (error) {
    console.error("Unable to load product details from MongoDB.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });

    return (
      <main className="py-10 sm:py-14">
        <Container>
          <p
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm leading-6 text-rose-900"
          >
            Product details could not be loaded. Check the MongoDB connection
            and try again.
          </p>
        </Container>
      </main>
    );
  }

  if (!product) {
    notFound();
  }

  const discountPercentage = getDiscountPercentage(
    product.price,
    product.discountPrice,
  );

  return (
    <>
      <main className="py-8 sm:py-12">
        <Container>
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-ink/55"
          >
            <Link href="/" className="hover:text-brand">
              Home
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-brand">
              Products
            </Link>
            <span>/</span>
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-brand"
            >
              {product.category}
            </Link>
            <span>/</span>
            <span className="truncate font-semibold text-ink">{product.name}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
            <ProductGallery
              images={product.images}
              productName={product.name}
              discountPercentage={discountPercentage}
            />
            <ProductInformation
              id={product.id}
              image={product.images[0] ?? ""}
              name={product.name}
              brand={product.brand}
              description={product.description}
              price={product.price}
              discountPrice={product.discountPrice}
              stock={product.stock}
              category={product.category}
              subCategory={product.subCategory}
              rating={product.rating}
              numReviews={product.numReviews}
              variants={product.variants}
            />
          </div>

          <ReviewList
            reviews={product.reviews}
            averageRating={product.rating}
            totalReviews={product.numReviews}
          />
          <ReviewForm />
        </Container>
      </main>
      <RelatedProducts products={product.relatedProducts} />
    </>
  );
}

export default function ProductDetailsPage(props: ProductDetailsPageProps) {
  return (
    <Suspense fallback={<ProductDetailsLoading />}>
      <ProductDetailsContent params={props.params} />
    </Suspense>
  );
}
