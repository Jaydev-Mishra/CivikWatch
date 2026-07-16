## 1. Architecture Design

```mermaid
flowchart TB
  U["Users (Anonymous / Moderator / Admin)"] --> W["Web App (Next.js)"]
  W --> API["API (NestJS)"]
  API --> DB["Database (PostgreSQL)"]
  API --> OBJ["Object Storage (Local / Cloudinary optional)"]
  W --> MAP["Maps (Mapbox optional / OSM fallback)"]
  W --> AUTH["Auth (Local session/JWT / Clerk optional)"]
```

## 2. Technology Description

- Monorepo: pnpm workspaces
- Frontend: Next.js 15 + TypeScript + TailwindCSS + shadcn/ui + Framer Motion
- Backend: NestJS + TypeScript
- Database: PostgreSQL (Docker for local development)
- ORM: Prisma (in the backend) with a shared type layer for API contracts
- Maps:
  - Default (no keys needed): OpenStreetMap tiles
  - Optional: Mapbox for production-grade styling and performance
- Media storage:
  - Default: local disk storage for dev (uploads directory)
  - Optional: Cloudinary for production
- Auth:
  - Anonymous reporting requires no login
  - Admin/moderator login defaults to local credentials (seeded admin user)
  - Optional: Clerk integration later

## 3. Route Definitions (Frontend)

| Route | Purpose |
|-------|---------|
| / | Home page |
| /reports | Browse reports (map + list, filters, search) |
| /report | Submit a new report |
| /reports/[id] | Issue detail page with timeline and related issues |
| /admin | Admin dashboard overview |
| /admin/queue | Review queue |
| /admin/reports/[id] | Admin report review/detail |
| /admin/categories | Category management |
| /admin/users | User/role management |
| /login | Admin/moderator login |

## 4. API Definitions

### 4.1 Domain Types (Shared)

```ts
export type ReportStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED";

export type Severity = "LOW" | "MEDIUM" | "HIGH";

export type MediaType = "IMAGE" | "VIDEO";

export type ReportMedia = {
  id: string;
  type: MediaType;
  url: string;
  width?: number;
  height?: number;
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  color: string;
  createdAt: string;
};

export type Report = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  status: ReportStatus;
  severity: Severity;
  credibilityLevel: "LOW" | "MEDIUM" | "HIGH";
  viewCount: number;
  createdAt: string;
  approvedAt?: string;
  resolvedAt?: string;
};
```

### 4.2 Public API (Anonymous)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /api/public/reports | List public reports with filters/search/pagination |
| GET | /api/public/reports/:id | Get report detail, timeline, related issues |
| POST | /api/public/reports | Submit a new report (creates SUBMITTED) |
| POST | /api/public/reports/:id/media | Upload media for a report (pre-approval) |

Filter parameters for list:
- category (string)
- status (array)
- severity (array)
- q (string)
- from/to (date)
- lat/lng/radiusKm (geo filter)
- sort (newest, mostViewed, mostUrgent, recentlyResolved)

### 4.3 Admin API (Authenticated)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/auth/login | Login for admin/moderator |
| POST | /api/auth/logout | Logout |
| GET | /api/admin/dashboard | KPI data |
| GET | /api/admin/reports | List reports (including submitted/rejected) |
| GET | /api/admin/reports/:id | Admin report detail |
| POST | /api/admin/reports/:id/approve | Approve report |
| POST | /api/admin/reports/:id/reject | Reject with reason |
| POST | /api/admin/reports/:id/flag | Flag as spam/harassment/sensitive/false |
| POST | /api/admin/reports/:id/merge | Merge duplicate into canonical |
| POST | /api/admin/reports/:id/status | Change workflow status (approved → in_progress → resolved) |
| GET | /api/admin/categories | List categories |
| POST | /api/admin/categories | Create category |
| PATCH | /api/admin/categories/:id | Update category |
| DELETE | /api/admin/categories/:id | Delete category (soft delete recommended) |
| GET | /api/admin/users | List users |
| POST | /api/admin/users/invite | Create/invite user |
| PATCH | /api/admin/users/:id | Update role/active state |

## 5. Server Architecture Diagram

```mermaid
flowchart LR
  C["Controller"] --> S["Service"]
  S --> R["Repository"]
  R --> D["PostgreSQL"]
  S --> M["Media Service"]
  M --> FS["Local Storage / Cloudinary"]
```

## 6. Data Model

### 6.1 Data Model Definition (ER)

```mermaid
erDiagram
  CATEGORY ||--o{ REPORT : "has"
  REPORT ||--o{ REPORT_MEDIA : "has"
  REPORT ||--o{ REPORT_EVENT : "timeline"
  USER ||--o{ REPORT_EVENT : "creates"
  USER ||--o{ MODERATION_ACTION : "creates"

  CATEGORY {
    uuid id
    string name
    string slug
    string icon
    string color
    timestamptz created_at
  }

  REPORT {
    uuid id
    uuid category_id
    string title
    text description
    string location_label
    float latitude
    float longitude
    string status
    string severity
    string credibility_level
    int view_count
    timestamptz created_at
    timestamptz approved_at
    timestamptz resolved_at
    text admin_notes
  }

  REPORT_MEDIA {
    uuid id
    uuid report_id
    string type
    string url
    int width
    int height
    timestamptz created_at
  }

  REPORT_EVENT {
    uuid id
    uuid report_id
    uuid actor_user_id
    string actor_type
    string event_type
    text message
    timestamptz created_at
  }

  USER {
    uuid id
    string email
    string password_hash
    string role
    bool active
    timestamptz created_at
  }

  MODERATION_ACTION {
    uuid id
    uuid report_id
    uuid actor_user_id
    string action_type
    string reason
    timestamptz created_at
  }
```

### 6.2 Data Definition Language (PostgreSQL)

```sql
create extension if not exists pgcrypto;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text not null,
  color text not null,
  created_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id),
  title text not null,
  description text not null,
  location_label text not null,
  latitude double precision not null,
  longitude double precision not null,
  status text not null,
  severity text not null,
  credibility_level text not null,
  view_count integer not null default 0,
  admin_notes text,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  resolved_at timestamptz
);

create index if not exists reports_created_at_idx on reports(created_at desc);
create index if not exists reports_category_idx on reports(category_id);
create index if not exists reports_status_idx on reports(status);
create index if not exists reports_severity_idx on reports(severity);
create index if not exists reports_lat_lng_idx on reports(latitude, longitude);

create table if not exists report_media (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references reports(id) on delete cascade,
  type text not null,
  url text not null,
  width integer,
  height integer,
  created_at timestamptz not null default now()
);

create index if not exists report_media_report_idx on report_media(report_id);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists report_events (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references reports(id) on delete cascade,
  actor_user_id uuid references users(id),
  actor_type text not null,
  event_type text not null,
  message text,
  created_at timestamptz not null default now()
);

create index if not exists report_events_report_idx on report_events(report_id, created_at asc);

create table if not exists moderation_actions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references reports(id) on delete cascade,
  actor_user_id uuid not null references users(id),
  action_type text not null,
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists moderation_actions_report_idx on moderation_actions(report_id, created_at desc);
```

## 7. Operational Notes (MVP)
- Anonymous reports are never public until approved.
- Public endpoints must never return admin notes or moderation reasons.
- Location is required; “Use my location” is optional.
- Required photo enforcement is category-based and validated server-side.
- Duplicate detection MVP: geo radius + title similarity; admin merge is the authoritative action.
