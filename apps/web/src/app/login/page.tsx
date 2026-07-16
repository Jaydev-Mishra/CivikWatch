"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import { Shield } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@civicwatch.local");
  const [password, setPassword] = useState("admin1234");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push("/admin");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <div className="rounded-2xl border border-civic-border bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-civic-secondary text-white">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="text-lg font-semibold text-civic-secondary">Admin login</div>
            <div className="mt-1 text-sm text-slate-600">Use the seeded admin account in development.</div>
          </div>
        </div>

        {error ? (
          <div className="mt-4 rounded-xl border border-civic-border bg-[rgba(220,38,38,0.06)] p-3 text-sm text-slate-800">
            {error}
          </div>
        ) : null}

        <div className="mt-6 space-y-3">
          <div>
            <div className="text-xs font-medium text-slate-700">Email</div>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-civic-border bg-white px-3 text-sm outline-none transition focus:border-civic-primary"
            />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-700">Password</div>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="mt-1 h-10 w-full rounded-xl border border-civic-border bg-white px-3 text-sm outline-none transition focus:border-civic-primary"
            />
          </div>
          <button
            disabled={loading}
            onClick={submit}
            className="mt-2 w-full rounded-xl bg-civic-primary px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}

