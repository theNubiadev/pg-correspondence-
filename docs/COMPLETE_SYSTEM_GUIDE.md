# Complete System Guide  
## Postgraduate College Correspondence Management System  
### University of Ibadan

This document explains **everything** about the system: what it is, why it was built, how to open it, how each type of staff uses it, how the workflow works, and how ICT installs and maintains it.

Write this for two audiences:

1. **Registry and office staff** — people who will use the register every day  
2. **ICT / technical staff** — people who install, host, and maintain it  

---

# Part 1 — What this system is

## The problem it solves

Today, incoming letters at the Postgraduate College are often written into a **hand-written registry book**. That causes familiar problems:

- A letter can sit on a desk and nobody knows where it is  
- You cannot search by matric number, name, or subject quickly  
- There is no clear record of *who* moved a file, *when*, and *why*  
- Reports for the Provost have to be counted by hand  

This application **replaces that book** with a digital register.

Every letter that arrives is:

1. Logged once  
2. Given a unique reference number (for example `PG/2026/000016`)  
3. Routed to the right office  
4. Tracked until it is completed, rejected, or archived  

**Nothing can quietly disappear.** Every movement is recorded permanently.

## Official name and branding

| Item | Value |
|------|--------|
| Organisation | The Postgraduate College, University of Ibadan |
| Motto | *Recte Sapere Fons* |
| System name | PG School Correspondence System |
| Primary colour | `#003773` (navy indigo from the crest) |
| Accent colour | `#D1AE6C` (gold from the motto ribbon — used sparingly) |

The crest in the sidebar and on the sign-in page is the official College mark.

---

# Part 2 — How to open and sign in

## On this computer (development)

The project folder is:

```
/Users/apple/Desktop/excel folder/pg-correspondence-system
```

Start it:

```bash
cd "/Users/apple/Desktop/excel folder/pg-correspondence-system"
npm run dev
```

Then open in a browser:

- http://localhost:3000  
- or http://localhost:3001 (if 3000 is already in use)

## Demo accounts (after seeding)

| Who | Email | Password |
|-----|--------|----------|
| Super Admin | `registry.admin@pgcollege.ui.edu.ng` | `ChangeMe!2026` |
| Registry Officer | `registry.officer@pgcollege.ui.edu.ng` | `Registry@2026` |
| Provost | `provost@pgcollege.ui.edu.ng` | `Registry@2026` |
| Deputy Provost | `deputy.provost@pgcollege.ui.edu.ng` | `Registry@2026` |
| Finance Officer | `finance.officer@pgcollege.ui.edu.ng` | `Registry@2026` |
| Other demo staff | *(see seed)* | `Registry@2026` |

**Change these passwords before any real (production) use.**

## Signing in

1. Go to `/login`  
2. Enter staff email and password  
3. You land on **Overview** (the dashboard)  

If you forget your password, use **Forgot password?** A reset link is emailed when SMTP is configured; in local development the link is printed in the server terminal.

---

# Part 3 — The main screens (for everyday users)

Think of the left sidebar as the “table of contents” of the system.

## 1. Overview (Dashboard)

**What it shows**

- How many letters exist in *your* view of the register  
- How many are still being treated  
- How many arrived today  
- How many are waiting for approval  
- How many are overdue  
- Charts of received vs completed  
- “Deal with these first” — urgent / late items  
- “What has just happened” — recent movements  

**Who uses it**

Everyone. A Department Officer only sees their department’s numbers. The Provost / Super Admin see the whole College.

## 2. Register

**This is the digital registry book.**

You can:

- Search by reference number, name, matric number, or subject  
- Filter by stage, priority, category, department, officer, dates  
- Use saved views: All, Still open, Assigned to me, Awaiting approval, Past target date, Closed, Archive  
- Open any row to see the full file  
- Export to CSV / Excel (if you have permission)  

## 3. Log new letter

Used by **Registry Officers** (and Super Admin) when a physical letter arrives.

You fill in, in the same order you would read a paper letter:

1. Who is writing (student / staff, name, matric or staff ID, faculty…)  
2. What the letter is about (subject, details, category)  
3. Urgency and dates (priority, date received, target date)  
4. Optionally where it goes next (department / officer)  

When you save, the system **automatically** creates a reference such as:

```
PG/2026/000181
```

You cannot pick that number. It can never be reused.

## 4. Letter detail page

Open any letter from the register. You will see:

| Section | Meaning |
|---------|---------|
| Reference + subject | The file identity |
| Status / priority / due badges | Where it stands right now |
| Progress rail (pipeline) | Received → Assigned → In review → Approval → Signed → Dispatched → Completed |
| What the letter says | Description and remarks |
| Contact details | Phone, email, faculty, dates, officers |
| Movement history | Timeline of every action (append-only) |
| Remarks | Comments from officers |
| Documents | Scanned letter and attachments |
| Action buttons | Assign, Approve, Reject, Forward, Sign, Dispatch, etc. |

Only actions that are **allowed for the current stage and your role** appear as buttons.

## 5. My desk

Letters waiting **for you personally**. Same as the register, already filtered to “Assigned to me”.

## 6. Awaiting approval

Letters sitting with the Provost’s office for a decision. Visible to people who can approve / reject / sign.

## 7. Reports

Generate daily, weekly, monthly, yearly, pending, completed, department, or officer reports. Preview on screen, then export.

## 8. Analytics

Charts for intake, completion rate, department workload, and categories — for management review.

## 9. Departments / Staff accounts / Audit trail / Settings

Administration screens (mostly Super Admin):

- **Departments** — the offices letters can be routed to  
- **Staff accounts** — who can sign in and their role  
- **Audit trail** — forensic log of every change (who, when, old/new value, IP)  
- **Settings** — reference prefix, SLA days, your own profile and password  

---

# Part 4 — Roles (who can do what)

Permissions control the buttons you see. Role names are just convenient bundles.

| Role | Everyday meaning |
|------|------------------|
| **Super Administrator** | Full control. Creates users, departments, settings. Sees every letter. |
| **Registry Officer** | Logs letters, assigns them, updates the register, dispatches, archives. |
| **Provost** | Approves, rejects, digitally signs; can view the whole register. |
| **Deputy Provost** | Like Provost, but usually without digital signing / assignment unless granted. |
| **Department Officer** | Only sees letters for their office (Finance, ICT, Admissions…). Works them, forwards, returns. |
| **Staff** | Only sees letters assigned to them personally. Updates progress and remarks. |

### Visibility rules (important)

- **All** — Provost / Registry / Super Admin style accounts  
- **Department** — only letters currently with (or involving) your department  
- **Own** — only letters assigned to you  

A Finance officer **cannot** open a letter that never entered Finance. That is intentional.

---

# Part 5 — The workflow (how a letter moves)

A letter does **not** jump randomly. It moves through stages. The engine only allows legal moves.

### Happy path (typical)

```
Received
   → Assigned
   → In review
   → Awaiting approval
   → Approved
   → Signed
   → Dispatched
   → Completed
   → Archived
```

### Also possible

- **Forwarded** — sent to another office  
- **Returned** — sent back to registry with a comment  
- **Rejected** — declined; reason is required and kept forever  
- **Reopened** — brought back into circulation with a reason  

### What is recorded on every move

- Who did it  
- Exact date and time  
- Comment (when required)  
- From / to department  
- IP address (when available)  

These entries live in **Movement history** and **cannot be edited or deleted** — even by a Super Admin. Database triggers block `UPDATE` and `DELETE`.

---

# Part 6 — Reference numbers

Format:

```
PG / YEAR / six-digit sequence
```

Examples: `PG/2026/000001`, `PG/2026/000180`

Rules:

- Generated by PostgreSQL, not by the browser  
- Gapless and collision-free even if two officers click Save together  
- Unique forever  
- Prefix (`PG`) can be changed in Settings  

---

# Part 7 — Search

Two ways:

1. **Search box** on the Register page  
2. **⌘K / Ctrl+K** command palette anywhere  

You can search by:

- Reference number (or just the digits, e.g. `000016`)  
- Applicant name  
- Matric / staff ID  
- Subject  
- Plus filters for status, department, priority, dates  

Search respects visibility — a Department Officer never finds another unit’s letters.

---

# Part 8 — Notifications

You are notified when, for example:

- A letter is assigned to you  
- Approval is required  
- Something is returned / approved / rejected / completed  

Use the **bell** in the top bar, or open **Notifications** for the full list.

---

# Part 9 — Attachments (scanned letters)

On a letter’s detail page you can upload:

- PDF  
- Word (`.doc`, `.docx`)  
- Images (PNG, JPEG, WebP, TIFF)  

Maximum size: **25 MB** per file.

Storage:

- **Production:** Supabase Storage (when keys are set in `.env`)  
- **Local development:** files under `storage/uploads/` on disk  

Downloads require sign-in (or a short-lived signed link).

---

# Part 10 — For ICT: how the software is built

## Technology

| Layer | Choice |
|-------|--------|
| App framework | Next.js 15 (App Router) |
| Language | TypeScript |
| UI | React 19, Tailwind CSS v4, shadcn/ui |
| Database | **PostgreSQL only** (Prisma 6 ORM) — no MySQL |
| Auth | Cookie JWT sessions + bcrypt passwords |
| Charts | Recharts |
| Export | CSV + Excel (ExcelJS) |
| Files | Supabase Storage or local folder |

## Important folders

```
pg-correspondence-system/
├── prisma/                 Database schema, migrations, seed
├── src/app/(auth)/         Login / forgot / reset password
├── src/app/(app)/          All signed-in pages
├── src/components/         UI (dashboard, register, forms…)
├── src/lib/auth/           Permissions, sessions, guards
├── src/lib/workflow/       Status machine (what moves are allowed)
├── src/server/actions/     Save / assign / approve / create user…
├── src/server/queries/     Read data for pages
├── docs/                   This guide and related docs
├── README.md               Shorter technical README
└── .env                    Secrets (never commit this)
```

## Install from scratch

```bash
cd "/Users/apple/Desktop/excel folder/pg-correspondence-system"
cp .env.example .env
# Edit DATABASE_URL and DIRECT_URL (and secrets)

npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Production:

```bash
npm run build
npm start
```

## Critical environment variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | App database connection (pooled on Supabase) |
| `DIRECT_URL` | Direct DB connection for migrations |
| `AUTH_SECRET` | Signs session cookies |
| `SIGNATURE_SECRET` | Hashes digital signatures |
| `NEXT_PUBLIC_APP_URL` | Public URL of the site |
| Supabase keys | Optional — for cloud file storage |

Full table: see `README.md` and `.env.example`.

## Database integrity features

Built into PostgreSQL (not only the app):

1. **Atomic reference allocator** — `next_correspondence_reference(year)`  
2. **Append-only triggers** — audit log, workflow history, digital signatures cannot be edited  
3. **Full-text search** — `search_vector` + trigram indexes for fuzzy name/reference match  
4. **CHECK constraints** — e.g. students need matric numbers  

---

# Part 11 — Screen map (every page)

| URL | Purpose |
|-----|---------|
| `/login` | Sign in |
| `/forgot-password` | Request reset |
| `/reset-password` | Choose new password |
| `/dashboard` | Overview |
| `/correspondence` | Full register |
| `/correspondence/new` | Log a letter |
| `/correspondence/[id]` | One letter (timeline + actions) |
| `/correspondence/[id]/edit` | Amend details |
| `/my-desk` | Assigned to me |
| `/approvals` | Awaiting approval |
| `/reports` | Report builder |
| `/reports/preview` | Report results |
| `/analytics` | Charts |
| `/notifications` | All alerts |
| `/departments` | Manage offices |
| `/staff` | Manage accounts |
| `/audit-trail` | Forensic log |
| `/settings` | System settings |
| `/settings/profile` | My details / password |
| `/forbidden` | “You do not have permission” |

---

# Part 12 — Suggested daily routine (registry)

1. Sign in → check **Overview** for overdue and awaiting approval counts  
2. Open **Register** → log any new letters that arrived  
3. Assign each new letter to the right department / officer  
4. During the day, use **Search** or **⌘K** when someone asks “where is my letter?”  
5. At end of day, run a **Daily report** if required  

## Suggested routine (Provost)

1. Open **Awaiting approval**  
2. Open each file, read the summary and timeline  
3. **Approve** or **Reject** (rejection needs a reason)  
4. **Sign** when required  
5. Check **Analytics** weekly for bottlenecks  

## Suggested routine (Department officer)

1. Open **My desk** or **Register → Still open**  
2. **Start review** on new assignments  
3. Add remarks / attach scanned replies  
4. **Forward**, **Return to registry**, or **Mark completed** as appropriate  

---

# Part 13 — What is intentionally permanent

These cannot be silently changed:

- Workflow / movement history  
- Audit log entries  
- Digital signature records  
- Reference numbers already issued  

Soft-deleted letters are hidden from the register but retained for accountability.

---

# Part 14 — What is still optional / future

The core register, workflow, reports, admin, and attachments are built. Items you may add later:

- Role-permission editor UI (schema already supports it)  
- PDF report packs (CSV/Excel export already works)  
- SMTP email for password resets in production  
- Auto-archive job based on Settings SLA  
- Bulk staff import  

---

# Part 15 — Quick troubleshooting

| Problem | What to try |
|---------|-------------|
| Page won’t load | Confirm `npm run dev` is running; try http://localhost:3000 or :3001 |
| “Those sign-in details are not correct” | Check email spelling; after 5 failures the account locks for 15 minutes |
| Cannot see a letter | Your role may not have visibility; ask Super Admin |
| Cannot approve | Letter must be in **Awaiting approval**, and your role needs approve permission |
| Upload fails | File too large (>25 MB) or wrong type; or disk/Supabase not configured |
| Database errors on start | Check `DATABASE_URL` / `DIRECT_URL` in `.env`; run `npx prisma migrate deploy` |

---

# Part 16 — One-page summary

**This system is the Postgraduate College’s digital registry book.**

- Colours: navy `#003773`, gold `#D1AE6C` (sparingly)  
- Database: PostgreSQL + Prisma  
- Every letter gets `PG/YEAR/NNNNNN`  
- Every movement is recorded forever  
- Each role only sees what they should  
- Built for non-technical staff: plain English, big buttons, clear labels  

Project path:

```
/Users/apple/Desktop/excel folder/pg-correspondence-system
```

Shorter technical install notes: `README.md`  
This full explanation: `docs/COMPLETE_SYSTEM_GUIDE.md`

---

*Internal use — The Postgraduate College, University of Ibadan.*
