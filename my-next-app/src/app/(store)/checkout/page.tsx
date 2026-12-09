import { redirect } from "next/navigation";
import { auth } from "@/auth";
import Container from "@/components/ui/Container";

export const instant = false;

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="min-h-[65vh] py-12">
      <Container>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">Secure checkout</p>
        <h1 className="mt-2 text-3xl font-semibold text-brand sm:text-4xl">Checkout</h1>
        <section className="mt-8 rounded-3xl border border-ink/10 bg-white p-6">
          <p className="text-sm text-ink/55">Checkout is ready for {session.user.email}.</p>
        </section>
      </Container>
    </main>
  );
}
