import { auth } from "@/auth";
import Container from "@/components/ui/Container";

export default async function OrdersPage() {
  await auth();
  return (
    <main className="min-h-[65vh] py-12">
      <Container>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">Purchase history</p>
        <h1 className="mt-2 text-3xl font-semibold text-brand sm:text-4xl">Your orders</h1>
        <section className="mt-8 rounded-3xl border border-dashed border-ink/15 bg-white/70 p-10 text-center">
          <p className="text-sm text-ink/55">You have no orders yet.</p>
        </section>
      </Container>
    </main>
  );
}
