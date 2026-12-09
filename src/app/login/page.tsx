"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (result?.error) {
        setError("Invalid email or password.");
        return;
      }
      const session = await fetch("/api/auth/session").then((response) =>
        response.json(),
      ) as { user?: { role?: "USER" | "ADMIN" } };
      window.location.href =
        session.user?.role === "ADMIN" ? "/admin" : "/account";
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-ink/10 bg-white p-6 shadow-xl sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">Welcome back</p>
        <h1 className="mt-2 text-3xl font-semibold text-brand">Sign in to DashFlow</h1>
        <p className="mt-2 text-sm text-ink/55">Access your account, orders, and saved items.</p>

        {error ? <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <label className="block text-sm font-medium text-ink">
            Email
            <div className="relative mt-2">
              <Mail aria-hidden="true" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
              <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" className="h-12 w-full rounded-xl border border-ink/15 pl-10 pr-4 outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" placeholder="you@example.com" />
            </div>
          </label>
          <label className="block text-sm font-medium text-ink">
            Password
            <div className="relative mt-2">
              <Lock aria-hidden="true" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
              <input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} autoComplete="current-password" className="h-12 w-full rounded-xl border border-ink/15 pl-10 pr-11 outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" placeholder="Enter your password" />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/45">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          <button disabled={loading} type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white disabled:opacity-60">
            {loading ? "Signing in..." : "Sign in"} {!loading ? <ArrowRight size={18} /> : null}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-ink/40"><span className="h-px flex-1 bg-ink/10" /> or <span className="h-px flex-1 bg-ink/10" /></div>
        <button type="button" onClick={() => void signIn("google", { redirectTo: "/account" })} className="h-12 w-full rounded-xl border border-ink/15 text-sm font-semibold text-ink hover:bg-sand">
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-ink/55">New to DashFlow? <Link href="/register" className="font-semibold text-brand hover:underline">Create an account</Link></p>
      </section>
    </main>
  );
}
