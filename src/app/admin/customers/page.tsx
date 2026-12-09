import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { connection } from "next/server";

export default async function AdminCustomersPage() {
  await connection();
  await connectToDatabase();
  const customers = await User.find({ role: "USER" })
    .select("name email role createdAt")
    .sort({ createdAt: -1 })
    .lean();
  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-ink">Customers</h1>
      <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {customers.length === 0 ? (
          <div className="grid h-48 place-items-center text-sm text-ink/50">No customers found.</div>
        ) : (
          <div className="divide-y divide-ink/8">
            {customers.map((customer) => (
              <div key={customer._id!.toString()} className="flex items-center justify-between gap-4 px-5 py-4">
                <div><p className="font-semibold">{customer.name}</p><p className="mt-1 text-sm text-ink/50">{customer.email}</p></div>
                <p className="text-xs text-ink/45">
                  {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : "-"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
