# Project Handoff Package

This archive contains the **PG School Correspondence Management System** — source code, database schema, seed data, and documentation.

## What's included

| Item | Location |
|------|----------|
| Application source (Next.js 15 + React 19) | `src/` |
| Database schema & migrations | `prisma/schema.prisma`, `prisma/migrations/` |
| Supabase storage/SQL migrations | `supabase/migrations/` |
| Seed script (demo users + sample correspondence) | `prisma/seed.ts` |
| Staff authentic list (CSV) | `prisma/authentic.csv` |
| Database export (JSON snapshot) | `data/export/database-export.json` |
| Full user & ICT guide | `docs/COMPLETE_SYSTEM_GUIDE.md` |
| Environment template | `.env.example` |

## Quick start (recipient)

### 1. Prerequisites

- Node.js 20+
- PostgreSQL 15+ (or a Supabase project)
- npm

### 2. Install

```bash
cd pg-correspondence-system
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL, DIRECT_URL, AUTH_SECRET, etc.
```

### 3. Set up the database

**Option A — Fresh database (recommended for new install):**

```bash
npm run db:deploy    # apply migrations
npm run db:seed      # create demo users & sample data
npm run db:import-authentic   # optional: import staff from authentic.csv
```

**Option B — Restore from JSON export:**

The file `data/export/database-export.json` is a snapshot of the live database at export time. To load it, use Prisma Studio or a custom import script after migrations are applied.

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:3000

### Demo login (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `registry.admin@pgcollege.ui.edu.ng` | `ChangeMe!2026` |
| Registry Officer | `registry.officer@pgcollege.ui.edu.ng` | `Registry@2026` |

See `docs/COMPLETE_SYSTEM_GUIDE.md` for the full account list and workflow.

## Environment variables

Copy `.env.example` to `.env`. Required keys:

- `DATABASE_URL` — pooled Postgres connection
- `DIRECT_URL` — direct Postgres connection (for migrations)
- `AUTH_SECRET` — session signing secret (`openssl rand -base64 48`)
- `SIGNATURE_SECRET` — digital signature hashing
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — for file attachments (optional in dev)

## Scripts reference

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run db:migrate` | Create/apply migrations (dev) |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed demo data |
| `npm run db:import-authentic` | Import staff from CSV |
| `npm run db:studio` | Open Prisma Studio |

## Security note

Do **not** commit `.env` to version control. If credentials were shared separately, rotate them after handoff.

## Support documentation

- `docs/COMPLETE_SYSTEM_GUIDE.md` — end-user and ICT guide
- `docs/TECH_STACK.md` — architecture overview
- `docs/AUTHENTIC_TABLE.md` — staff provisioning from authentic list
