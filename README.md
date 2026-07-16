# CivicWatch

Anonymous community civic reporting platform (map-first) with a moderation workflow.

## Apps

- [apps/web](file:///C:/Users/AJ/Documents/trae_projects/CivicWatch/apps/web) — Next.js frontend
- [apps/api](file:///C:/Users/AJ/Documents/trae_projects/CivicWatch/apps/api) — NestJS backend (SQLite via Prisma for local dev)
- [packages/shared](file:///C:/Users/AJ/Documents/trae_projects/CivicWatch/packages/shared) — shared types

## Local Development

Prerequisites:

- Node.js (already installed in this environment)

### 1) Install dependencies

```bash
npm install
```

### 2) Set up the database (SQLite)

```bash
cd apps/api
npx prisma db push
npx prisma db seed
```

### 3) Start the backend

```bash
cd apps/api
npm run start:dev
```

Backend runs on:

- http://127.0.0.1:4000

Quick check:

- http://127.0.0.1:4000/health

### 4) Start the frontend

```bash
cd apps/web
npm run dev
```

Frontend runs on:

- http://localhost:3000

## Default Admin Account (dev)

Seeded by [apps/api/prisma/seed.ts](file:///C:/Users/AJ/Documents/trae_projects/CivicWatch/apps/api/prisma/seed.ts):

- Email: admin@civicwatch.local
- Password: admin1234

Admin UI:

- http://localhost:3000/login
- http://localhost:3000/admin

## MVP Feature Coverage

- Anonymous report submission with required-photo enforcement (checked on approve)
- Public browse (map + list), issue detail (timeline, media, related)
- Admin login (cookie JWT), dashboard, review queue (approve/reject)
