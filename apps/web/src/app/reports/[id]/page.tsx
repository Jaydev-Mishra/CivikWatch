"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getPublicReport } from "@/lib/api";
import type { PublicReportDetail, ReportStatus } from "@civicwatch/shared";
import { ArrowLeft, CheckCircle2, Clock, MapPin, ShieldAlert, Flame } from "lucide-react";

function badgeColor(status: ReportStatus | string) {
  if (status === "RESOLVED") return "bg-civic-success text-white";
  if (status === "IN_PROGRESS") return "bg-civic-primary text-white";
  if (status === "APPROVED") return "bg-civic-primary text-white";
  if (status === "UNDER_REVIEW") return "bg-civic-warning text-white";
  if (status === "SUBMITTED") return "bg-slate-500 text-white";
  return "bg-slate-700 text-white";
}

const STATUS_ICON = {
  RESOLVED: CheckCircle2,
  UNDER_REVIEW: ShieldAlert,
  IN_PROGRESS: Flame,
  APPROVED: Clock,
  SUBMITTED: Clock,
  REJECTED: Clock,
} as const;

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [data, setData] = useState<PublicReportDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPublicReport(id)
      .then((d) => setData(d))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <Link href="/reports" className="text-sm text-civic-primary hover:underline">
          <span className="inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to reports
          </span>
        </Link>
        <div className="mt-6 rounded-2xl border border-civic-border bg-white p-6 text-sm text-slate-700">
          {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-civic-border bg-white p-6 text-sm text-slate-700">
          Loading…
        </div>
      </div>
    );
  }

  const Icon = STATUS_ICON[data.report.status] ?? Clock;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link href="/reports" className="text-sm text-civic-primary hover:underline">
        <span className="inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to reports
        </span>
      </Link>

      <header className="mt-5 rounded-2xl border border-civic-border bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${badgeColor(data.report.status)}`}>
                <Icon className="h-3.5 w-3.5" />
                {data.report.status.replaceAll("_", " ")}
              </span>
              <span className="inline-flex items-center rounded-full border border-civic-border bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                {data.category.name}
              </span>
            </div>
            <h1 className="mt-3 text-xl font-semibold leading-7 text-civic-secondary">
              {data.report.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {data.report.locationLabel}
              </span>
              <span>{new Date(data.report.createdAt).toLocaleString()}</span>
              <span className="tabular-nums">{data.report.viewCount} views</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/report?duplicateOf=${encodeURIComponent(data.report.id)}`}
              className="rounded-xl border border-civic-border bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
            >
              Report similar
            </Link>
          </div>
        </div>
      </header>

      {data.media?.length ? (
        <section className="mt-5 overflow-hidden rounded-2xl border border-civic-border bg-white shadow-sm">
          <div className="grid gap-2 p-3 sm:grid-cols-2">
            {data.media.map((m) =>
              m.type === "VIDEO" ? (
                <video key={m.id} controls className="h-56 w-full rounded-xl bg-slate-900 object-cover" src={`${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4000"}${m.url}`} />
              ) : (
                <img
                  key={m.id}
                  alt=""
                  className="h-56 w-full rounded-xl bg-slate-100 object-cover"
                  src={`${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4000"}${m.url}`}
                />
              ),
            )}
          </div>
        </section>
      ) : null}

      <section className="mt-5 rounded-2xl border border-civic-border bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-civic-secondary">Description</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
          {data.report.description}
        </p>
      </section>

      <section className="mt-5 rounded-2xl border border-civic-border bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-civic-secondary">Timeline</h2>
        <div className="mt-4 space-y-3">
          {data.events.map((e) => (
            <div key={e.id} className="flex gap-3">
              <div className="mt-1 h-2.5 w-2.5 rounded-full bg-civic-primary" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-medium text-slate-800">{e.eventType.replaceAll("_", " ")}</div>
                  <div className="text-xs text-slate-500">{new Date(e.createdAt).toLocaleString()}</div>
                </div>
                {e.message ? <div className="mt-1 text-xs text-slate-600">{e.message}</div> : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      {data.related?.length ? (
        <section className="mt-5 rounded-2xl border border-civic-border bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-civic-secondary">Related issues</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {data.related.map((r) => (
              <Link
                key={r.report.id}
                href={`/reports/${r.report.id}`}
                className="rounded-xl border border-civic-border bg-white p-4 transition hover:bg-slate-50"
              >
                <div className="text-xs font-medium text-slate-600">{r.category.name}</div>
                <div className="mt-1 line-clamp-2 text-sm font-semibold text-civic-secondary">
                  {r.report.title}
                </div>
                <div className="mt-2 text-xs text-slate-600">{r.report.locationLabel}</div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

