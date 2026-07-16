"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getCategories, listPublicReports, ReportListItem } from "@/lib/api";
import { ReportsMap } from "@/components/map/reports-map";
import { Search } from "lucide-react";

function ReportsPageInner() {
  const params = useSearchParams();
  const initialCategory = params.get("category") ?? undefined;

  const [categories, setCategories] = useState<Array<{ slug: string; name: string }>>([]);
  const [items, setItems] = useState<ReportListItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | undefined>(initialCategory);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    getCategories()
      .then((c) => {
        setApiError(null);
        setCategories(c.map((x) => ({ slug: x.slug, name: x.name })));
      })
      .catch(() => setApiError("API unavailable. Start the API server (port 4000)."));
  }, []);

  useEffect(() => {
    setLoading(true);
    listPublicReports({ limit: 50, category, q: q.trim() || undefined })
      .then((r) => {
        setApiError(null);
        setItems(r.items);
      })
      .catch(() => setApiError("API unavailable. Start the API server (port 4000)."))
      .finally(() => setLoading(false));
  }, [category, q]);

  const selected = useMemo(
    () => items.find((i) => i.report.id === selectedId),
    [items, selectedId],
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-civic-secondary">Community reports</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse map markers and verified public reports.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, location, description"
              className="h-10 w-full rounded-xl border border-civic-border bg-white pl-9 pr-3 text-sm outline-none ring-0 transition focus:border-civic-primary sm:w-[320px]"
            />
          </label>

          <select
            value={category ?? ""}
            onChange={(e) => setCategory(e.target.value ? e.target.value : undefined)}
            className="h-10 w-full rounded-xl border border-civic-border bg-white px-3 text-sm outline-none transition focus:border-civic-primary sm:w-[220px]"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {apiError ? (
        <div className="rounded-2xl border border-civic-border bg-white p-6 text-sm text-slate-700 shadow-sm">
          {apiError}
        </div>
      ) : null}

      <div className="grid min-h-[70vh] grid-cols-1 gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="overflow-hidden rounded-2xl border border-civic-border bg-white shadow-sm">
          <div className="h-[52vh] lg:h-[70vh]">
            <ReportsMap items={items} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
        </div>

        <div className="rounded-2xl border border-civic-border bg-white shadow-sm">
          <div className="border-b border-civic-border px-4 py-3">
            <div className="text-sm font-semibold text-civic-secondary">
              {loading ? "Loading…" : `${items.length} reports`}
            </div>
            {selected ? (
              <div className="mt-1 text-xs text-slate-600">
                Selected: {selected.report.title}
              </div>
            ) : (
              <div className="mt-1 text-xs text-slate-600">Select a marker to preview.</div>
            )}
          </div>
          <div className="max-h-[48vh] overflow-auto p-2 lg:max-h-[64vh]">
            {items.map((item) => (
              <button
                key={item.report.id}
                onClick={() => setSelectedId(item.report.id)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  selectedId === item.report.id
                    ? "border-civic-primary bg-[rgba(37,99,235,0.06)]"
                    : "border-civic-border hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-medium text-slate-700">
                    {item.category.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(item.report.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="mt-1 line-clamp-2 text-sm font-semibold text-civic-secondary">
                  {item.report.title}
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  {item.report.locationLabel}
                </div>
                <div className="mt-3">
                  <Link
                    href={`/reports/${item.report.id}`}
                    className="text-xs font-medium text-civic-primary hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Open details
                  </Link>
                </div>
              </button>
            ))}
            {items.length === 0 && !loading ? (
              <div className="p-6 text-sm text-slate-600">No reports found. Try adjusting filters.</div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-10">
          <div className="rounded-2xl border border-civic-border bg-white p-6 text-sm text-slate-700 shadow-sm">
            Loading…
          </div>
        </div>
      }
    >
      <ReportsPageInner />
    </Suspense>
  );
}

