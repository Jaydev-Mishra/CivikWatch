"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createReport, getCategories, uploadReportMedia } from "@/lib/api";
import { LocationPicker } from "@/components/report/location-picker";
import { AlertTriangle, CheckCircle2, Upload } from "lucide-react";

type CategoryOption = { id: string; slug: string; name: string };

function requiresPhoto(categorySlug: string | undefined) {
  return categorySlug === "theft" || categorySlug === "fire" || categorySlug === "accident";
}

function ReportPageInner() {
  const params = useSearchParams();
  const duplicateOf = params.get("duplicateOf") ?? undefined;

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [category, setCategory] = useState<string>("");
  const [title, setTitle] = useState(() =>
    duplicateOf ? "Possible duplicate report" : "",
  );
  const [description, setDescription] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [severity, setSeverity] = useState<"LOW" | "MEDIUM" | "HIGH">("LOW");
  const [coords, setCoords] = useState({ lat: 27.7172, lng: 85.324 });
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ id: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const required = useMemo(() => requiresPhoto(category), [category]);

  useEffect(() => {
    getCategories()
      .then((c) => setCategories(c.map((x) => ({ id: x.id, slug: x.slug, name: x.name }))))
      .catch(() => {});
  }, []);

  async function submit() {
    setError(null);
    if (!category) return setError("Please choose a category.");
    if (title.trim().length < 6) return setError("Title must be at least 6 characters.");
    if (description.trim().length < 12) return setError("Description must be at least 12 characters.");
    if (locationLabel.trim().length < 2) return setError("Please add a short location label.");
    if (required && files.length === 0) return setError("A photo is required for this category.");

    setSubmitting(true);
    try {
      const created = await createReport({
        category,
        title: title.trim(),
        description: description.trim(),
        locationLabel: locationLabel.trim(),
        latitude: coords.lat,
        longitude: coords.lng,
        severity,
      });

      for (const f of files) {
        await uploadReportMedia(created.id, f);
      }

      setResult(created);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-civic-border bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-civic-success text-white">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-semibold text-civic-secondary">Report submitted</div>
              <div className="mt-1 text-sm text-slate-600">
                Your report is now in the review queue. It will become public after approval.
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/reports/${result.id}`}
                  className="rounded-xl bg-civic-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-95"
                >
                  Open report
                </Link>
                <Link
                  href="/reports"
                  className="rounded-xl border border-civic-border bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
                >
                  Browse community map
                </Link>
              </div>
              <div className="mt-4 text-xs text-slate-500">Report ID: {result.id}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h1 className="text-xl font-semibold text-civic-secondary">Report an issue</h1>
          <p className="mt-1 text-sm text-slate-600">
            Anonymous by default. Please avoid personal information. Reports are reviewed before they appear publicly.
          </p>

          {error ? (
            <div className="mt-4 rounded-2xl border border-civic-border bg-[rgba(220,38,38,0.05)] p-4 text-sm text-slate-800">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 text-civic-danger" />
                <div>{error}</div>
              </div>
            </div>
          ) : null}

          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
              <div className="text-sm font-semibold text-civic-secondary">Category</div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 h-10 w-full rounded-xl border border-civic-border bg-white px-3 text-sm outline-none transition focus:border-civic-primary"
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              {required ? (
                <div className="mt-2 text-xs text-civic-danger">
                  Photo required for this category.
                </div>
              ) : (
                <div className="mt-2 text-xs text-slate-500">Add a photo when possible to improve verification.</div>
              )}
            </div>

            <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
              <div className="text-sm font-semibold text-civic-secondary">Title</div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short, clear issue title"
                className="mt-2 h-10 w-full rounded-xl border border-civic-border bg-white px-3 text-sm outline-none transition focus:border-civic-primary"
              />
              <div className="mt-2 text-xs text-slate-500">Keep it factual and action-oriented.</div>
            </div>

            <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
              <div className="text-sm font-semibold text-civic-secondary">Description</div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                placeholder="What happened? What should responders know?"
                className="mt-2 w-full rounded-xl border border-civic-border bg-white px-3 py-2 text-sm outline-none transition focus:border-civic-primary"
              />
              <div className="mt-2 text-xs text-slate-500">Do not include names, phone numbers, or private addresses.</div>
            </div>

            <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
              <div className="text-sm font-semibold text-civic-secondary">Location label</div>
              <input
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                placeholder="e.g., Near Riverside Park, Ward 3"
                className="mt-2 h-10 w-full rounded-xl border border-civic-border bg-white px-3 text-sm outline-none transition focus:border-civic-primary"
              />
            </div>

            <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
              <div className="text-sm font-semibold text-civic-secondary">Urgency</div>
              <select
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as "LOW" | "MEDIUM" | "HIGH")
                }
                className="mt-2 h-10 w-full rounded-xl border border-civic-border bg-white px-3 text-sm outline-none transition focus:border-civic-primary"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="rounded-2xl border border-civic-border bg-white p-4 shadow-sm">
              <div className="text-sm font-semibold text-civic-secondary">Evidence</div>
              <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-civic-border bg-slate-50 px-4 py-4 text-sm text-slate-700 transition hover:bg-slate-100">
                <Upload className="h-4 w-4" />
                <span>Upload photos or videos</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  onChange={(e) =>
                    setFiles(Array.from(e.target.files ?? []).slice(0, 5))
                  }
                />
              </label>
              {files.length ? (
                <div className="mt-3 text-xs text-slate-600">
                  {files.length} file(s) selected
                </div>
              ) : null}
            </div>

            <button
              disabled={submitting}
              onClick={submit}
              className="w-full rounded-xl bg-civic-primary px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit report"}
            </button>
          </div>
        </div>

        <div className="lg:pt-[54px]">
          <LocationPicker value={coords} setValue={setCoords} />
        </div>
      </div>
    </div>
  );
}

export default function ReportPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl px-4 py-10">
          <div className="rounded-2xl border border-civic-border bg-white p-6 text-sm text-slate-700 shadow-sm">
            Loading…
          </div>
        </div>
      }
    >
      <ReportPageInner />
    </Suspense>
  );
}

