"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminDashboard, logout } from "@/lib/api";
import { CheckCircle2, Clock, LogOut, Shield } from "lucide-react";

export default function AdminPage() {
  const [data, setData] = useState<{ total: number; pending: number; active: number; resolved: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminDashboard()
      .then((d) => setData(d))
      .catch(() => setError("Not signed in"));
  }, []);

  async function signOut() {
    await logout().catch(() => {});
    location.href = "/login";
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-civic-border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-civic-secondary text-white">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-semibold text-civic-secondary">Admin</div>
              <div className="mt-1 text-sm text-slate-600">
                Sign in to review submissions and manage the platform.
              </div>
            </div>
          </div>
          <div className="mt-5">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl bg-civic-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-95"
            >
              Go to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-civic-border bg-white p-6 shadow-sm text-sm text-slate-700">
          Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-civic-secondary">Admin dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Review queue, moderation, and basic analytics.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/queue"
            className="inline-flex items-center justify-center rounded-xl bg-civic-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-95"
          >
            Open queue
          </Link>
          <button
            onClick={signOut}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-civic-border bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-600">Total</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-civic-secondary">{data.total}</div>
        </div>
        <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Clock className="h-4 w-4 text-civic-warning" /> Pending
          </div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-civic-secondary">{data.pending}</div>
        </div>
        <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-600">Active</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-civic-secondary">{data.active}</div>
        </div>
        <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <CheckCircle2 className="h-4 w-4 text-civic-success" /> Resolved
          </div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-civic-secondary">{data.resolved}</div>
        </div>
      </div>
    </div>
  );
}

