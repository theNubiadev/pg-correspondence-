# Technology Stack  
## Postgraduate College Correspondence Management System  
### University of Ibadan

This document lists **every major technology** used in the project, what it does, and why it was chosen.  
Use it when handing the system to ICT, writing a project report, or onboarding a developer.

---

## 1. Stack at a glance

| Layer | Technology | Version (pinned / target) |
|-------|------------|---------------------------|
| Language | TypeScript | 5.x |
| Runtime | Node.js | 20+ |
| Framework | Next.js (App Router) | 15.5.x |
| UI library | React | 19.x |
| Styling | Tailwind CSS | v4 |
| Components | shadcn/ui (Radix primitives) | latest via CLI |
| Database | PostgreSQL | 15+ |
| ORM | Prisma | 6.16.x |
| Auth | Custom JWT cookie sessions + bcrypt | — |
| Validation | Zod | 3.x / 4.x as installed |
| Forms | React Hook Form + Server Actions | — |
| Tables | TanStack Table | v8 |
| Data fetching (client) | TanStack Query (React Query) | v5 |
| Animation | Framer Motion | latest |
| Icons | Lucide React | latest |
| Charts | Recharts | latest |
| Excel export | ExcelJS | latest |
| File storage | Supabase Storage **or** local disk | — |
| Hosted DB option | Supabase (PostgreSQL) | — |
| Package manager | npm | ships with Node |

**Not used:** MySQL, Bootstrap, generic admin templates.

---

## 2. Frontend stack

### Next.js 15 (App Router)
- **What it is:** React framework for full-stack web apps.  
- **Why:** Server Components, Server Actions, file-based routing, middleware for auth, production-ready hosting.  
- **Where:** Entire `src/app/` directory.  
- **Key ideas used:**
  - `(auth)` and `(app)` route groups  
  - `middleware.ts` for session gate  
  - Server Actions instead of separate REST for most writes  

### React 19
- **What it is:** UI component library.  
- **Why:** Required by Next.js 15; supports modern hooks (`useActionState`, etc.).  
- **Where:** All `.tsx` components under `src/components/` and app pages.

### TypeScript
- **What it is:** Typed JavaScript.  
- **Why:** Catches mistakes before runtime; safer for enterprise registry data.  
- **Where:** Whole codebase (`*.ts`, `*.tsx`).

### Tailwind CSS v4
- **What it is:** Utility-first CSS framework.  
- **Why:** Fast, consistent styling without large CSS files; easy branding via CSS variables.  
- **Where:** `src/app/globals.css`, class names on every component.  
- **Branding tokens:** Primary indigo `#003773`, gold `#D1AE6C` (OKLCH in CSS).

### shadcn/ui + Radix UI
- **What it is:** Copy-in component kit built on accessible Radix primitives.  
- **Why:** Clean, modern controls (dialogs, tables, selects) without looking like Bootstrap.  
- **Where:** `src/components/ui/` (Button, Dialog, Table, Sheet, etc.).

### Framer Motion
- **What it is:** Animation library for React.  
- **Why:** Smooth page transitions, timeline, form messages — without heavy custom CSS.  
- **Where:** Auth cards, timeline, form banners, sidebar active rail.

### Lucide React
- **What it is:** Icon set.  
- **Why:** Clear, consistent icons for non-technical users.  
- **Where:** Navigation, workflow actions, badges.

### TanStack Table
- **What it is:** Headless table engine.  
- **Why:** Sortable, accessible register without shipping all rows to the browser.  
- **Where:** Correspondence register (`register-table.tsx`). Sorting/pagination stay on the server via URL params.

### TanStack Query (React Query)
- **What it is:** Client-side data cache / polling.  
- **Why:** Live notification bell and command-palette search without full page reloads.  
- **Where:** `src/components/providers.tsx`, notification bell, search API.

### Recharts
- **What it is:** Chart library.  
- **Why:** Dashboard and analytics (area, bar, donut charts).  
- **Where:** `src/components/dashboard/charts.tsx`, analytics page.

### Fonts
- **Geist / Geist Mono** — UI and code (reference numbers).  
- **Source Serif 4** — institutional headings / wordmark.  
Loaded via `next/font/google` in `src/app/layout.tsx`.

---

## 3. Backend & data stack

### PostgreSQL
- **What it is:** Relational database.  
- **Why:** Required source of truth for a registry; supports transactions, full-text search, triggers.  
- **Why not MySQL:** Project requirement; PostgreSQL features used heavily (`pg_trgm`, generated columns, triggers).  
- **Where:** Local `pgcms` database or Supabase Postgres.

### Prisma ORM (v6)
- **What it is:** Type-safe database client and migrations.  
- **Why:** Schema in one place (`prisma/schema.prisma`), generated TypeScript types, safe migrations.  
- **Where:** `prisma/`, `src/lib/prisma.ts`, all server queries/actions.

### Server Actions
- **What it is:** Next.js functions that run on the server and are called from forms.  
- **Why:** Secure mutations (create letter, approve, create user) without writing a separate API for every action.  
- **Where:** `src/server/actions/*.ts`.

### Route Handlers (API routes)
- **What they are:** HTTP endpoints under `src/app/api/`.  
- **Used for:**
  - `/api/search` — command palette  
  - `/api/notifications` — bell polling  
  - `/api/export/register` — CSV / Excel  
  - `/api/attachments/[id]` — file download  
  - `/api/health` — uptime check  

### Zod
- **What it is:** Schema validation library.  
- **Why:** Same rules on the server for forms (login, correspondence, admin).  
- **Where:** `src/lib/validations/`.

### React Hook Form
- **What it is:** Form state helper (where used alongside Server Actions / controlled fields).  
- **Why:** Smooth client-side field behaviour; paired with Zod where needed.

---

## 4. Authentication & security stack

| Piece | Technology | Purpose |
|-------|------------|---------|
| Password hashing | **bcryptjs** | Store passwords safely |
| Session tokens | **jose** (JWT) | Signed, time-limited session cookies |
| Session rows | PostgreSQL `sessions` table | Revoke / expire sessions server-side |
| Middleware | Next.js `middleware.ts` | Bounce anonymous users before render |
| Authorisation | Custom RBAC (`permissions.ts` + guards) | Roles and fine-grained permissions |
| Audit | `audit_logs` + DB triggers | Who changed what; append-only |
| Digital signatures | HMAC-style hash with `SIGNATURE_SECRET` | Tamper-evident approvals |

---

## 5. File storage stack

| Mode | Technology | When |
|------|------------|------|
| Production | **Supabase Storage** | `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` set |
| Development | **Local filesystem** (`storage/uploads/`) | Keys not set |

Supported types: PDF, Word, PNG, JPEG, WebP, TIFF (max 25 MB).  
Logic: `src/lib/storage.ts`.

---

## 6. Reporting & export stack

| Need | Technology |
|------|------------|
| Interactive charts | Recharts |
| Spreadsheet export | ExcelJS (`.xlsx`) |
| Simple export | CSV (built-in string generation) |
| Dates / relative time | date-fns |

---

## 7. Tooling & quality

| Tool | Purpose |
|------|---------|
| **npm** | Install packages, run scripts |
| **ESLint** + `eslint-config-next` | Lint React / Next code |
| **TypeScript compiler (`tsc`)** | Typecheck (`npm run typecheck`) |
| **Vitest** | Unit tests (where configured) |
| **Prisma Migrate** | Database schema versions |
| **Prisma Studio** | Visual DB browser (`npm run db:studio`) |

---

## 8. Hosting options (deployment)

The app is a standard Node / Next.js app. Typical targets:

| Host | Notes |
|------|--------|
| **Vercel** | Easy Next.js deploy; use Supabase for Postgres + Storage |
| **Railway / Render / VM** | Run `npm run build && npm start` |
| **Supabase** | Hosted PostgreSQL + Storage (not the Next app itself) |

Environment secrets live in `.env` (never commit). Template: `.env.example`.

---

## 9. How the layers connect (simple diagram)

```
Browser (React UI + Tailwind + shadcn)
        │
        │  forms / clicks
        ▼
Next.js Server (Server Actions + API routes)
        │
        ├── Auth (JWT cookie + permissions)
        ├── Workflow engine (status transitions)
        ├── Prisma Client
        │         │
        │         ▼
        │   PostgreSQL (register, users, audit…)
        │
        └── Storage (Supabase bucket OR local disk)
```

---

## 10. Package names (npm)

Main dependencies you will see in `package.json`:

**Framework & UI**  
`next`, `react`, `react-dom`, `typescript`, `tailwindcss`, `@tanstack/react-table`, `@tanstack/react-query`, `framer-motion`, `lucide-react`, `recharts`, `next-themes`, `sonner`, `class-variance-authority`, `clsx`, `tailwind-merge`

**Data & auth**  
`@prisma/client`, `prisma`, `zod`, `jose`, `bcryptjs`, `date-fns`, `server-only`

**Storage & export**  
`@supabase/supabase-js`, `exceljs`

**UI primitives** (via shadcn)  
`@radix-ui/react-*` packages for dialog, dropdown, select, tabs, etc.

---

## 11. Related project documents

| File | Contents |
|------|----------|
| `README.md` | Install, demo accounts, env vars |
| `docs/COMPLETE_SYSTEM_GUIDE.md` | Full user + ICT explanation |
| `docs/TECH_STACK.md` | **This file** — every stack explained |
| `pg-correspondence-system.code-workspace` | Open the project in VS Code / Cursor |

---

## 12. One-line summary for reports

> The Postgraduate College Correspondence Management System is a **Next.js 15 / React 19 / TypeScript** web application styled with **Tailwind CSS v4** and **shadcn/ui**, backed by **PostgreSQL** via **Prisma ORM**, with **JWT session auth**, **Zod** validation, **TanStack Table/Query**, **Recharts**, and **Supabase Storage** (or local files) for attachments.

---

*Internal use — The Postgraduate College, University of Ibadan.*
