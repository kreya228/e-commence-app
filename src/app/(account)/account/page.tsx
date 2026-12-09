import { auth } from "@/auth";
import Container from "@/components/ui/Container";

export default async function AccountPage() {
  const session = await auth();
  return (
    <main className="min-h-[65vh] py-12">
      <Container>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">My account</p>
        <h1 className="mt-2 text-3xl font-semibold text-brand sm:text-4xl">Welcome, {session?.user.name ?? "Customer"}</h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <section className="rounded-3xl border border-ink/10 bg-white p-6">
            <h2 className="font-semibold text-brand">Profile</h2>
            <p className="mt-2 text-sm text-ink/55">{session?.user.email}</p>
          </section>
          <a href="/orders" className="rounded-3xl border border-ink/10 bg-white p-6 transition hover:border-brand/20">
            <h2 className="font-semibold text-brand">Orders</h2>
            <p className="mt-2 text-sm text-ink/55">View your order history.</p>
          </a>
        </div>
      </Container>
    </main>
  );
}
