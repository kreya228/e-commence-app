"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirmPassword) {
      setError("All fields are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = (await response.json()) as { error?: string; fields?: Record<string, string[]> };
      if (!response.ok) {
        const firstFieldError = payload.fields
          ? Object.values(payload.fields).flat()[0]
          : undefined;
        setError(firstFieldError ?? payload.error ?? "Registration failed.");
        return;
      }
      setSuccess("Account created successfully. Redirecting to login...");
      window.setTimeout(() => router.push("/login"), 700);
    } finally {
      setLoading(false);
    }
  }

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-ink/10 bg-white p-6 shadow-xl sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand/60">Join DashFlow</p>
        <h1 className="mt-2 text-3xl font-semibold text-brand">Create your account</h1>
        {error ? <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
        {success ? <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p> : null}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {[
            { field: "name" as const, label: "Full Name", type: "text", icon: User, placeholder: "Jane Doe", autocomplete: "name" },
            { field: "email" as const, label: "Email", type: "email", icon: Mail, placeholder: "you@example.com", autocomplete: "email" },
          ].map(({ field, label, type, icon: Icon, placeholder, autocomplete }) => (
            <label key={field} className="block text-sm font-medium text-ink">
              {label}
              <div className="relative mt-2">
                <Icon aria-hidden="true" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
                <input value={form[field]} onChange={(event) => update(field, event.target.value)} type={type} autoComplete={autocomplete} placeholder={placeholder} className="h-12 w-full rounded-xl border border-ink/15 pl-10 pr-4 outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" />
              </div>
            </label>
          ))}
          {[
            { field: "password" as const, label: "Password", autocomplete: "new-password" },
            { field: "confirmPassword" as const, label: "Confirm Password", autocomplete: "new-password" },
          ].map(({ field, label, autocomplete }) => (
            <label key={field} className="block text-sm font-medium text-ink">
              {label}
              <div className="relative mt-2">
                <Lock aria-hidden="true" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
                <input value={form[field]} onChange={(event) => update(field, event.target.value)} type={showPassword ? "text" : "password"} autoComplete={autocomplete} placeholder={label} className="h-12 w-full rounded-xl border border-ink/15 pl-10 pr-11 outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" />
                {field === "password" ? (
                  <button type="button" aria-label={showPassword ? "Hide passwords" : "Show passwords"} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/45">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                ) : null}
              </div>
            </label>
          ))}
          <button disabled={loading} type="submit" className="h-12 w-full rounded-xl bg-brand text-sm font-semibold text-white disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-ink/55">Already have an account? <Link href="/login" className="font-semibold text-brand hover:underline">Sign in</Link></p>
      </section>
    </main>
  );
}
