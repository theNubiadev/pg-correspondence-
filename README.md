# PG School Correspondence Management System

Digital replacement for the Postgraduate College registry book at the University of Ibadan. Officers log incoming letters, route them through departments, record approvals and signatures, and retain a complete movement history — the same trail a physical register would carry, but searchable, permission-controlled, and auditable.

Built for **ICT** (installation and maintenance) and **registry officers** (day-to-day use).

---

## Brand and interface

The interface uses colours taken from the official College crest:

| Colour | Hex | Usage |
|--------|-----|-------|
| Indigo | `#003773` | Primary actions, sidebar, headings |
| Gold | `#D1AE6C` | Accents only — sparingly, as on the crest ribbon |

Navigation labels are written in plain English (“Register”, “My desk”, “Movement history”) rather than technical terms. Forms follow the order a clerk reads a physical letter. Submit buttons disable while saving so a slow connection cannot create duplicate records.

---

## Technology

| Layer | Choice |
|-------|--------|
| Framework | [Next.js 15](https://nextjs.org) (App Router) |
| UI | React 19, TypeScript, Tailwind CSS v4, shadcn/ui |
| Database | PostgreSQL 15+ via [Prisma 6](https://www.prisma.io) |
| Auth | Cookie sessions (JWT), bcrypt password hashes |
| File storage | Supabase Storage when configured; local filesystem fallback for development |
| Charts / export | Recharts, ExcelJS, jsPDF |

Supabase is used as the hosted Postgres and optional object storage provider. The application runs equally well against a local PostgreSQL instance.

---

## Prerequisites

- **Node.js 20+**
- **PostgreSQL 15+** (local install or Supabase project)
- **npm** (ships with Node)

Optional for production file uploads:

- A Supabase project with a Storage bucket (default name: `correspondence`)

---

## Quick start

```bash
cp .env.example .env
# Edit .env — at minimum set DATABASE_URL and DIRECT_URL

npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with a demo account (below).

Without Supabase Storage keys in `.env`, uploaded documents are saved under `storage/uploads/` on disk. This folder is git-ignored and is suitable for local development only.

---

## Demo accounts

After seeding, the following accounts are available:

| Email / Username | Role | Password |
|------------------|------|----------|
| `registry.admin@pgcollege.ui.edu.ng` or `admin` | Super Administrator | `ChangeMe!2026` |
| `provost` or `staff` | Provost Office (log letters) | `Staff@2026` |
| `provost@pgcollege.ui.edu.ng` | Provost Office | `Staff@2026` |
| `ict` or `ict@pgcollege.ui.edu.ng` | Department Officer (ICT) | `Dept@2026` |
| `finance`, `records`, `admission`, `registry`, `store`, `dpa`, `dpad`, `provost_unit` | Department Officer (unit desk) | `Dept@2026` |
| *(unit email, e.g. `finance@pgcollege.ui.edu.ng`)* | Department Officer | `Dept@2026` |

The super-admin email and password can be overridden with `SEED_SUPER_ADMIN_EMAIL` and `SEED_SUPER_ADMIN_PASSWORD`. Unit passwords use `SEED_DEPT_PASSWORD` (default `Dept@2026`). Provost Office counter passwords use `SEED_STAFF_PASSWORD` (default `Staff@2026`).

Change these passwords before any production deployment.

---

## Roles and permissions

Permissions — not role names — control what each person can do. A Super Admin can adjust role bundles at runtime under **Settings → Roles**.

| Role | What they can do (plain English) |
|------|----------------------------------|
| **Super Administrator** | Everything: manage staff, departments, roles, settings; view and act on all correspondence; export and audit. |
| **Registry Officer** | Log incoming letters, edit register entries, assign and route files, dispatch and archive, upload documents, export the register, view analytics. |
| **Provost** | View all correspondence; approve, reject, and digitally sign; forward items; upload documents; view reports. |
| **Deputy Provost** | Same as Provost except digital signing and assignment (unless granted back individually). |
| **Department Officer** | See correspondence in their department; review, forward, return, and complete items routed to them; upload documents; export their scope. |
| **Staff** | See only files personally assigned to them; record review progress, return items, add remarks, upload documents. |

**Visibility scope** is derived automatically from permissions:

- `correspondence.view.all` — entire register
- `correspondence.view.department` — items with, or that passed through, their department
- `correspondence.view.own` — personally assigned items only

---

## Project structure

```
pg-correspondence-system/
├── prisma/
│   ├── schema.prisma          # Data model
│   ├── seed.ts                # Demo org, users, and sample register
│   └── migrations/            # SQL migrations (incl. reference allocator)
├── src/
│   ├── app/                   # Next.js routes
│   │   ├── (auth)/            # Login, password reset
│   │   ├── (app)/             # Authenticated application pages
│   │   └── api/               # JSON/stream endpoints (export, attachments, search)
│   ├── components/            # UI components (correspondence, dashboard, forms, layout)
│   ├── hooks/                 # Client hooks
│   ├── lib/                   # Shared logic
│   │   ├── auth/              # Sessions, permissions, guards
│   │   ├── workflow/          # Status transitions engine
│   │   ├── storage.ts         # File upload (Supabase or local)
│   │   ├── reference.ts       # Reference number allocation
│   │   └── audit.ts           # Audit and activity logging
│   └── server/
│       ├── actions/           # Server Actions (mutations)
│       └── queries/           # Read-only data loaders
├── storage/uploads/           # Local file fallback (created at runtime, git-ignored)
└── supabase/migrations/       # Mirror of Prisma SQL for Supabase CLI deploy
```

---

## Reference numbers

Every logged letter receives a unique reference in the format:

```
PG/YYYY/NNNNNN
```

Examples: `PG/2026/000001`, `PG/2026/000180`.

Allocation is **atomic** — handled entirely inside PostgreSQL by the `next_correspondence_reference(year)` function (see migration `20260728090100_search_integrity`). A single `INSERT … ON CONFLICT DO UPDATE … RETURNING` locks the year counter so two officers saving at the same instant cannot receive the same number. The `reference_number` column also has a unique constraint as a final safeguard.

Reference allocation runs inside the same database transaction as the correspondence insert, so a failed save does not silently consume a number.

The prefix (`PG`) and SLA targets can be adjusted under **Settings** once signed in as a Super Admin.

---

## Audit trail and workflow history

Two complementary logs record what happened:

### Movement history (`workflow_history`)

An **append-only** ledger of workflow steps: logged, assigned, forwarded, approved, signed, dispatched, remarks added, documents attached, and so on. Entries are never updated or deleted — database triggers reject `UPDATE` and `DELETE` on this table.

This is the digital equivalent of the movement column in a physical registry book.

### Audit log (`audit_logs`)

A **forensic, field-level** log of creates, updates, deletes, logins, exports, and permission changes. Also append-only at the database level.

Application code writes to both logs inside transactions so a recorded change and the underlying data stay consistent.

---

## Environment variables

Copy `.env.example` to `.env` and fill in real values. **Never commit `.env`.**

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Pooled Postgres connection (PgBouncer port **6543** on Supabase). Used by the app at runtime. |
| `DIRECT_URL` | Yes | Direct Postgres connection (port **5432**). Used by Prisma Migrate. |
| `NEXT_PUBLIC_SUPABASE_URL` | For Storage | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For Storage | Public anon key (client-safe). |
| `SUPABASE_SERVICE_ROLE_KEY` | For Storage | Server-only key for signed upload/download. **Never expose to the browser.** |
| `SUPABASE_STORAGE_BUCKET` | For Storage | Bucket name (default: `correspondence`). |
| `AUTH_SECRET` | Yes | 32+ random bytes for session JWTs. Generate: `openssl rand -base64 48` |
| `SESSION_MAX_AGE` | No | Session lifetime in seconds (default `28800` = 8 hours). |
| `SIGNATURE_SECRET` | Yes | Secret for hashing digital signatures. |
| `NEXT_PUBLIC_APP_URL` | Yes | Public base URL, e.g. `http://localhost:3000` or production domain. |
| `NEXT_PUBLIC_APP_NAME` | No | Display name in the UI. |
| `NEXT_PUBLIC_ORG_NAME` | No | Organisation name shown in headers and reports. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | No | Email delivery for password reset. When unset, reset links are written to the server log in development. |
| `SEED_SUPER_ADMIN_EMAIL` | No | Super-admin email for seeding (default: `registry.admin@pgcollege.ui.edu.ng`). |
| `SEED_SUPER_ADMIN_PASSWORD` | No | Super-admin password for seeding (default: `ChangeMe!2026`). |

When `SUPABASE_SERVICE_ROLE_KEY` and `NEXT_PUBLIC_SUPABASE_URL` are both set, attachments upload to Supabase Storage. Otherwise files are stored locally under `storage/uploads/{correspondenceId}/`.

---

## npm scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Generate Prisma client and production build |
| `npm start` | Run production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm test` | Run Vitest tests |
| `npm run test:watch` | Vitest in watch mode |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:migrate` | Create/apply migrations in development |
| `npm run db:deploy` | Apply migrations in production (`prisma migrate deploy`) |
| `npm run db:seed` | Seed permissions, roles, departments, demo users, sample register |
| `npm run db:reset` | Reset database and re-run migrations + seed |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:sync-supabase` | Copy Prisma SQL migrations to `supabase/migrations/` |

---

## Deployment (Supabase)

### Database

1. Create a Supabase project.
2. Set `DATABASE_URL` to the **pooled** connection string (port 6543, `?pgbouncer=true`).
3. Set `DIRECT_URL` to the **direct** connection string (port 5432) for migrations.
4. Run `npm run db:deploy` (or `npx prisma migrate deploy`) against the direct URL.
5. Run `npm run db:seed` once to populate roles and an initial admin account.

Alternatively, apply the SQL files under `supabase/migrations/` with the Supabase CLI if your team prefers that workflow.

### Storage

1. Create a Storage bucket named `correspondence` (or match `SUPABASE_STORAGE_BUCKET`).
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and bucket name in environment variables.
3. Ensure the service role can read and write objects in that bucket.
4. New uploads will use Supabase automatically; existing local files are **not** migrated — plan a one-off copy if moving from a dev machine to Supabase.

### Application

- Set `NEXT_PUBLIC_APP_URL` to the production URL.
- Generate strong values for `AUTH_SECRET` and `SIGNATURE_SECRET`.
- Run `npm run build && npm start`, or deploy to a Node-compatible host (e.g. Vercel with a Postgres adapter, Railway, a VM).
- Server Actions accept uploads up to **26 MB** (configured in `next.config.ts`); individual files are limited to **25 MB** in application code.

---

## Attachments

Supported types: PDF, Word (`.doc`, `.docx`), PNG, JPEG, WebP, TIFF — up to **25 MB** each.

On a correspondence detail page, officers with upload permission can attach scanned letters and supporting documents. Downloads are served from `/api/attachments/{id}` with session authentication, or via a short-lived signed token for local storage links.

---

## Accessibility and non-technical UX notes

- **Large touch targets** on primary actions; submit buttons show a “Working…” state and cannot be double-clicked while a save is in progress.
- **Plain-language errors** — validation messages are written for registry staff, not developers.
- **Colour is not the only cue** — status badges include text labels; priority and status use icons as well as colour tokens.
- **Keyboard navigation** — sidebar, command palette (`⌘K` / `Ctrl+K`), and form fields are reachable without a mouse.
- **Screen reader labels** — icon-only buttons (e.g. remove attachment) include `aria-label` text.
- **No intermediary caching** on API responses that contain register data (`Cache-Control: private, no-store`).

---

## Health check

`GET /api/health` returns a simple JSON status payload and is excluded from session middleware — suitable for load balancer probes.

---

## Licence

Internal use — The Postgraduate College, University of Ibadan.
