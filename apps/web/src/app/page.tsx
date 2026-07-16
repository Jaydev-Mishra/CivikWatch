"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCategories, listPublicReports } from "@/lib/api";
import { ArrowRight, MapPinned } from "lucide-react";

type Stat = { label: string; value: string };

export default function Home() {
  const [stats, setStats] = useState<Stat[]>([
    { label: "Total reports", value: "—" },
    { label: "Resolved", value: "—" },
    { label: "Active", value: "—" },
    { label: "Communities", value: "—" },
  ]);
  const [categories, setCategories] = useState<
    Array<{ id: string; name: string; slug: string; icon: string; color: string; reportCount: number }>
  >([]);
  const [recent, setRecent] = useState<
    Array<{
      id: string;
      title: string;
      locationLabel: string;
      status: string;
      createdAt: string;
      category: { name: string; color: string };
    }>
  >([]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getCategories(),
      listPublicReports({ limit: 6 }),
      fetch(
        (process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "http://127.0.0.1:4000") +
          "/api/public/stats",
      )
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([cats, reports, statsRes]) => {
        if (cancelled) return;
        setCategories(cats);

        setRecent(
          reports.items.map((x) => ({
            id: x.report.id,
            title: x.report.title,
            locationLabel: x.report.locationLabel,
            status: x.report.status,
            createdAt: x.report.createdAt,
            category: { name: x.category.name, color: x.category.color },
          })),
        );

        if (statsRes) {
          setStats([
            { label: "Total reports", value: String(statsRes.total ?? "—") },
            { label: "Resolved", value: String(statsRes.resolved ?? "—") },
            { label: "Active", value: String(statsRes.active ?? "—") },
            { label: "Communities", value: String(statsRes.communities ?? "—") },
          ]);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const heroBg = useMemo(
    () => (
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(37,99,235,0.18),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(15,23,42,0.10),transparent_40%),radial-gradient(circle_at_30%_85%,rgba(245,158,11,0.12),transparent_45%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,rgba(15,23,42,0.18)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.18)_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>
    ),
    [],
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <section className="relative overflow-hidden rounded-[28px] border border-civic-border bg-civic-card p-8 shadow-card sm:p-10">
        {heroBg}
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-civic-border bg-white/70 px-3 py-1 text-xs text-slate-700">
            <MapPinned className="h-3.5 w-3.5 text-civic-primary" />
            Anonymous by default • Reviewed before public
          </div>
          <h1 className="mt-5 max-w-2xl text-3xl font-semibold tracking-tight text-civic-secondary sm:text-4xl">
            Report local issues. Improve your community.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Help keep your city safe and clean by reporting issues anonymously. CivicWatch is designed to feel
            civic-focused and trustworthy, not like a complaint board.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/report"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-civic-primary px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:brightness-95"
            >
              Report an Issue <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/reports"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-civic-border bg-white px-5 py-3 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
            >
              View Community Reports
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-civic-border bg-civic-card p-4 shadow-sm"
          >
            <div className="text-xs text-slate-600">{s.label}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums text-civic-secondary">
              {s.value}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg font-semibold text-civic-secondary">Categories</h2>
          <Link href="/reports" className="text-sm text-civic-primary hover:underline">
            Explore all
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/reports?category=${encodeURIComponent(c.slug)}`}
              className="group rounded-2xl border border-civic-border bg-civic-card p-4 shadow-sm transition hover:shadow-md"
            >
              <div className="text-sm font-medium text-civic-secondary">{c.name}</div>
              <div className="mt-1 text-xs text-slate-600">
                <span className="tabular-nums">{c.reportCount}</span> reports
              </div>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full w-1/2 rounded-full"
                  style={{ background: c.color }}
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg font-semibold text-civic-secondary">Recent reports</h2>
          <Link href="/reports" className="text-sm text-civic-primary hover:underline">
            View map
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {recent.map((r) => (
            <Link
              key={r.id}
              href={`/reports/${r.id}`}
              className="rounded-2xl border border-civic-border bg-civic-card p-4 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium text-white"
                  style={{ background: r.category.color }}
                >
                  {r.category.name}
                </div>
                <div className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleString()}</div>
              </div>
              <div className="mt-3 line-clamp-2 text-sm font-semibold text-civic-secondary">
                {r.title}
              </div>
              <div className="mt-2 text-xs text-slate-600">{r.locationLabel}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
