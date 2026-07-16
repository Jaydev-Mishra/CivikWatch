"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApproveReport, adminListReports, adminRejectReport, ReportListItem } from "@/lib/api";
import { Check, Eye, X } from "lucide-react";

export default function AdminQueuePage() {
  const [items, setItems] = useState<ReportListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await adminListReports({ limit: 50, status: ["SUBMITTED"] });
      setItems(res.items);
    } catch {
      setError("Not signed in");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(id: string) {
    await adminApproveReport(id);
    await load();
  }

  async function reject(id: string) {
    const reason = prompt("Reject reason (optional):") ?? undefined;
    await adminRejectReport(id, reason);
    await load();
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-civic-border bg-white p-6 shadow-sm">
          <div className="text-lg font-semibold text-civic-secondary">Review queue</div>
          <div className="mt-2 text-sm text-slate-600">Please sign in to access the admin queue.</div>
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

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-civic-secondary">Review queue</h1>
          <p className="mt-1 text-sm text-slate-600">Approve, reject, or open details for submitted reports.</p>
        </div>
        <button
          onClick={load}
          className="rounded-xl border border-civic-border bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-civic-border bg-white shadow-sm">
        <div className="grid grid-cols-[1.4fr_1fr_0.7fr_0.9fr] gap-3 border-b border-civic-border px-4 py-3 text-xs font-medium text-slate-600">
          <div>Title</div>
          <div>Category</div>
          <div>Location</div>
          <div className="text-right">Actions</div>
        </div>
        {loading ? (
          <div className="px-4 py-6 text-sm text-slate-700">Loading…</div>
        ) : null}
        {items.length === 0 ? (
          <div className="px-4 py-6 text-sm text-slate-700">No pending reports.</div>
        ) : null}

        <div>
          {items.map((item) => (
            <div
              key={item.report.id}
              className="grid grid-cols-[1.4fr_1fr_0.7fr_0.9fr] gap-3 border-b border-civic-border px-4 py-3"
            >
              <div>
                <div className="text-sm font-semibold text-civic-secondary line-clamp-2">
                  {item.report.title}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {new Date(item.report.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="text-sm text-slate-700">{item.category.name}</div>
              <div className="text-sm text-slate-700 line-clamp-2">{item.report.locationLabel}</div>
              <div className="flex justify-end gap-2">
                <Link
                  href={`/reports/${item.report.id}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-civic-border bg-white px-3 py-2 text-xs font-medium text-slate-800 transition hover:bg-slate-50"
                >
                  <Eye className="h-4 w-4" />
                  View
                </Link>
                <button
                  onClick={() => approve(item.report.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-civic-success px-3 py-2 text-xs font-medium text-white transition hover:brightness-95"
                >
                  <Check className="h-4 w-4" />
                  Approve
                </button>
                <button
                  onClick={() => reject(item.report.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-civic-danger px-3 py-2 text-xs font-medium text-white transition hover:brightness-95"
                >
                  <X className="h-4 w-4" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

