import { Category, Paginated, PublicReportDetail, Report } from "@civicwatch/shared";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

const DEBUG_URL = "http://127.0.0.1:7777/event";
const DEBUG_SESSION_ID = "web-internal-server-error";

function debugEvent(input: { msg: string; data?: Record<string, unknown> }) {
  fetch(DEBUG_URL, {
    method: "POST",
    body: JSON.stringify({
      sessionId: DEBUG_SESSION_ID,
      runId: "pre-fix",
      hypothesisId: "web",
      location: "apps/web/src/lib/api.ts:apiFetch",
      msg: input.msg,
      data: input.data ?? {},
      ts: Date.now(),
    }),
  }).catch(() => {});
}

async function apiFetch<T>(path: string, init?: RequestInit) {
  const url = `${API_BASE}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      credentials: "include",
    });
  } catch (err: unknown) {
    debugEvent({
      msg: "[DEBUG] apiFetch network error",
      data: {
        url,
        method: init?.method ?? "GET",
        message: err instanceof Error ? err.message : String(err),
      },
    });
    throw err;
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    debugEvent({
      msg: "[DEBUG] apiFetch non-2xx",
      data: { url, method: init?.method ?? "GET", status: res.status, body: text },
    });
    throw new Error(text || `Request failed: ${res.status}`);
  }

  return (await res.json()) as T;
}

export type CategoryWithCount = Category & { reportCount: number };

export type ReportListItem = {
  report: Report;
  category: Category;
  coverMedia: { id: string; type: "IMAGE" | "VIDEO"; url: string; createdAt: string } | null;
};

export async function getCategories() {
  return apiFetch<CategoryWithCount[]>("/api/public/categories");
}

export async function listPublicReports(input: {
  cursor?: string;
  limit?: number;
  category?: string;
  q?: string;
  status?: string[];
  severity?: string[];
}) {
  const params = new URLSearchParams();
  if (input.cursor) params.set("cursor", input.cursor);
  if (input.limit) params.set("limit", String(input.limit));
  if (input.category) params.set("category", input.category);
  if (input.q) params.set("q", input.q);
  if (input.status?.length) params.set("status", input.status.join(","));
  if (input.severity?.length) params.set("severity", input.severity.join(","));

  return apiFetch<Paginated<ReportListItem>>(`/api/public/reports?${params.toString()}`);
}

export async function getPublicReport(id: string) {
  return apiFetch<PublicReportDetail>(`/api/public/reports/${id}`);
}

export async function createReport(input: {
  category: string;
  title: string;
  description: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  severity: "LOW" | "MEDIUM" | "HIGH";
}) {
  return apiFetch<{ id: string }>("/api/public/reports", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function uploadReportMedia(reportId: string, file: File) {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${API_BASE}/api/public/reports/${reportId}/media`, {
    method: "POST",
    body: form,
    credentials: "include",
  });

  if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
  return (await res.json()) as {
    ok: boolean;
    media?: { id: string; type: "IMAGE" | "VIDEO"; url: string; createdAt: string };
  };
}

export async function login(email: string, password: string) {
  return apiFetch<{ user: { id: string; email: string; role: "ADMIN" | "MODERATOR" } }>(
    "/api/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }) },
  );
}

export async function logout() {
  return apiFetch<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
}

export async function adminDashboard() {
  return apiFetch<{ total: number; pending: number; active: number; resolved: number }>(
    "/api/admin/dashboard",
  );
}

export async function adminListReports(input: { cursor?: string; limit?: number; q?: string; status?: string[] }) {
  const params = new URLSearchParams();
  if (input.cursor) params.set("cursor", input.cursor);
  if (input.limit) params.set("limit", String(input.limit));
  if (input.q) params.set("q", input.q);
  if (input.status?.length) params.set("status", input.status.join(","));
  return apiFetch<Paginated<ReportListItem>>(`/api/admin/reports?${params.toString()}`);
}

export async function adminGetReport(id: string) {
  return apiFetch<PublicReportDetail>(`/api/admin/reports/${id}`);
}

export async function adminApproveReport(id: string) {
  return apiFetch<{ ok: boolean }>(`/api/admin/reports/${id}/approve`, { method: "POST" });
}

export async function adminRejectReport(id: string, reason?: string) {
  return apiFetch<{ ok: boolean }>(`/api/admin/reports/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

export async function adminSetStatus(id: string, status: "APPROVED" | "IN_PROGRESS" | "RESOLVED") {
  return apiFetch<{ ok: boolean }>(`/api/admin/reports/${id}/status`, {
    method: "POST",
    body: JSON.stringify({ status }),
  });
}

