import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Container from "@/components/ui/Container";

export default function HeroSection() {
  return (
    <section className="pb-14 pt-8 sm:pb-20 sm:pt-12 lg:pb-24">
      <Container>
        <div className="grid items-center gap-9 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
          <div className="order-2 max-w-xl lg:order-1">
            <Badge tone="accent" className="mb-5">
              <Sparkles aria-hidden="true" size={14} className="mr-1.5" />
              A little more considered
            </Badge>
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-brand sm:text-5xl lg:text-6xl">
              Good things for the{" "}
              <span className="relative inline-block">
                everyday.
                <span className="absolute -bottom-1 left-0 -z-10 h-3 w-full rounded-full bg-accent/70" />
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-ink/60 sm:text-lg sm:leading-8">
              Discover useful, beautiful finds chosen to make daily life feel a
              little brighter. Start with what feels like you.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                Shop Now <ArrowRight aria-hidden="true" size={17} />
              </Link>
              <Link
                href="/products"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-ink/15 bg-white/70 px-6 text-sm font-semibold text-ink transition hover:border-brand hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Explore Products
              </Link>
            </div>
            <p className="mt-8 text-sm text-ink/55">
              A thoughtful edit for{" "}
              <strong className="text-ink">your everyday</strong>
            </p>
          </div>

          <div className="relative order-1 min-h-[320px] overflow-hidden rounded-[2rem] bg-sand sm:min-h-[440px] lg:order-2 lg:min-h-[540px]">
            <Image
              src="/images/hero-shopping.jpg"
              alt="Friends finding pieces they love while shopping"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand/45 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-7 sm:left-7 sm:right-7">
              <div className="max-w-xs rounded-2xl bg-white/90 p-4 shadow-lg backdrop-blur-md sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand/60">
                  The new season edit
                </p>
                <p className="mt-1.5 text-lg font-semibold text-brand sm:text-xl">
                  Find your everyday favorite.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
