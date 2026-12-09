import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Card from "../ui/Card";
import ProductImage from "@/components/store/ProductImage";

export interface CategoryCardProps {
  name: string;
  detail: string;
  image: string;
  imageAlt: string;
  href?: string;
}

export default function CategoryCard({
  name,
  detail,
  image,
  imageAlt,
  href,
}: CategoryCardProps) {
  return (
    <Link
      href={href ?? `/products?category=${encodeURIComponent(name)}`}
      aria-label={`Explore ${name}`}
      className="group block rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4"
    >
      <Card interactive className="overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#f8f8f5]">
          <ProductImage
            src={image}
            alt={imageAlt}
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-white text-brand shadow-sm transition group-hover:bg-accent">
            <ArrowUpRight size={18} />
          </span>
        </div>
        <div className="p-4 sm:p-5">
          <h3 className="text-lg font-semibold text-ink">{name}</h3>
          <p className="mt-1 text-sm text-ink/55">{detail}</p>
        </div>
      </Card>
    </Link>
  );
}
