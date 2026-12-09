import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";

export default function PromoBanner() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-brand px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
          <div className="absolute -right-20 -top-24 size-72 rounded-full border-[40px] border-white/5" />
          <div className="absolute -bottom-32 right-1/4 size-72 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                Good finds, good feeling
              </p>
              <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Make room for things you’ll love using.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
                Explore the pieces that make ordinary moments feel a little
                more special.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-accent px-6 text-sm font-semibold text-brand transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Shop Now <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
