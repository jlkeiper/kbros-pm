# PRD: KBros PM — Project Management App
**Version:** 1.0  
**Date:** 2026-03-10  
**Status:** Ready for implementation

---

## Overview

Replace the static HTML PM dashboard at `pm.kbroscode.com` with a full React app — the operational brain of KBros. Two audiences: Jeremy (daily review, decisions) and Vera (read/write project state hourly). Everything Vera previously wrote to `projects.json` now lives in Supabase. The dashboard reads live data. Jeremy can interact directly.

**Domain:** `pm.kbroscode.com` (existing CloudFront + S3 infra)  
**Existing infra:** CloudFront `EE4ELCGI4UZ2E`, S3 `pm.kbroscode.com`

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | **Vite + React 18 + TypeScript** |
| Styling | **Tailwind CSS v3** |
| Backend / DB | **Supabase** (new project, see below) |
| Auth | **Supabase Auth** (email magic link — Jeremy only) |
| Real-time | **Supabase Realtime** (project cards live-update when Vera writes) |
| Icons | **Lucide React** |
| Routing | **React Router v6** |
| Deployment | **AWS S3 + CloudFront** (static export, same dist as today) |

---

## Supabase Project

**Project:** `kbros-pm` — ref `jwrmjxbfqdaveyoiyjpt`  
**URL:** `https://jwrmjxbfqdaveyoiyjpt.supabase.co`  
**Anon key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp3cm1qeGJmcWRhdmV5b2l5anB0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxNjkyODUsImV4cCI6MjA4ODc0NTI4NX0.llbumu6g5VSu82hKRcD7gL9sfJRND312WxaT0anpTxc`  
**Service role key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp3cm1qeGJmcWRhdmV5b2l5anB0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzE2OTI4NSwiZXhwIjoyMDg4NzQ1Mjg1fQ.WqAm-Rc2tnO1DDkq7lHUpdSFzzdKp1snfEGYQhXaFok`  
**All tables provisioned. No migrations needed — just wire up the client.**

**GitHub repo:** `https://github.com/jlkeiper/kbros-pm`  
**Deploy to:** S3 `pm.kbroscode.com` → CloudFront `EE4ELCGI4UZ2E`

### Schema

```sql
-- Projects
create table projects (
  id            text primary key,           -- slug e.g. "sabobingo"
  name          text not null,
  description   text,
  domain        text,
  repo          text,
  status        text not null default 'IN_PROGRESS'
                  check (status in ('IN_PROGRESS','PLANNING','PAUSED','BLOCKED','DEPLOYED','TOOL','ARCHIVED')),
  priority      text not null default 'medium'
                  check (priority in ('high','medium','low')),
  primary_dev   text,
  stale         boolean default false,
  last_activity date,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- Tasks (per project)
create table tasks (
  id          uuid primary key default gen_random_uuid(),
  project_id  text references projects(id) on delete cascade,
  title       text not null,
  description text,
  status      text not null default 'open'
                check (status in ('open','in_progress','done','cancelled')),
  priority    text not null default 'medium'
                check (priority in ('high','medium','low')),
  assigned_to text,                         -- "jeremy", "aj", "vera"
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Blockers (per project)
create table blockers (
  id          uuid primary key default gen_random_uuid(),
  project_id  text references projects(id) on delete cascade,
  description text not null,
  severity    text not null default 'medium'
                check (severity in ('high','medium','low')),
  resolved_at timestamptz,
  created_at  timestamptz default now()
);

-- Site health checks (Vera writes, dashboard reads)
create table site_health (
  id          uuid primary key default gen_random_uuid(),
  project_id  text references projects(id) on delete cascade,
  url         text not null,
  status_code int,
  checked_at  timestamptz default now()
);

-- Vera's run reports
create table vera_reports (
  id          uuid primary key default gen_random_uuid(),
  run_type    text not null check (run_type in ('full','pulse')),
  summary     text,
  alerts      jsonb default '[]',
  raw         jsonb,
  created_at  timestamptz default now()
);

-- Work queue — Jeremy leaves directives for Vera
create table work_queue (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  project_id  text references projects(id) on delete set null,
  assigned_to text default 'vera'
                check (assigned_to in ('vera','jeremy','aj')),
  status      text not null default 'queued'
                check (status in ('queued','in_progress','done','cancelled')),
  priority    text not null default 'medium'
                check (priority in ('high','medium','low')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Ideas funnel
create table ideas (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  stage       text not null default 'raw'
                check (stage in ('raw','scouted','viable','planned','building','deployed')),
  category    text,
  notes       text,
  source      text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- RLS: authenticated users can read/write everything
-- (Jeremy logs in via magic link)
-- Vera uses service_role key

alter table projects     enable row level security;
alter table tasks        enable row level security;
alter table blockers     enable row level security;
alter table site_health  enable row level security;
alter table vera_reports enable row level security;
alter table work_queue   enable row level security;
alter table ideas        enable row level security;

-- Authenticated read/write for all tables
create policy "Auth full access" on projects     for all to authenticated using (true) with check (true);
create policy "Auth full access" on tasks        for all to authenticated using (true) with check (true);
create policy "Auth full access" on blockers     for all to authenticated using (true) with check (true);
create policy "Auth full access" on site_health  for all to authenticated using (true) with check (true);
create policy "Auth full access" on vera_reports for all to authenticated using (true) with check (true);
create policy "Auth full access" on work_queue   for all to authenticated using (true) with check (true);
create policy "Auth full access" on ideas        for all to authenticated using (true) with check (true);
```

---

## Pages & Routes

### `/` — Dashboard Home
- **Header:** "KBros PM" + Vera's last run timestamp + status badge (green/red)
- **Alert strip:** active blockers and AWS alerts from latest vera_report (amber/red pills, dismissible)
- **Stats row:** total projects | active | stale | open blockers | queue depth
- **Project grid:** all non-archived projects as cards (see card spec below)
- **Work Queue preview:** top 3 queued items with "View All" → `/queue`

### `/projects` — Projects List
- Table view: name, status, priority, domain (linked), last activity, open tasks, open blockers
- Filters: status, priority, stale
- "New Project" button → inline form or modal

### `/projects/:id` — Project Detail
- Header: name, domain chip, repo chip, status badge, priority badge
- Tabs: **Overview** | **Tasks** | **Blockers** | **Health** | **Vera Notes**
- Overview: description, highlights, quick stats
- Tasks: list with add/edit/complete inline
- Blockers: list with add/resolve inline
- Health: sparkline of last 24 status checks for each URL
- Vera Notes: chronological vera_reports filtered to this project

### `/queue` — Work Queue
- Kanban columns: Queued → In Progress → Done
- Cards: title, project chip, assignee badge, priority
- "Add Directive" button (Jeremy → Vera task)

### `/ideas` — Ideas Funnel
- Kanban: Raw → Scouted → Viable → Planned → Building → Deployed
- Seed from existing `data/ideas.json` (63 ideas already catalogued)
- Click card to expand: description, notes, category tag
- "Add Idea" button

### `/reports` — Vera's History
- Chronological list of vera_reports
- Expand each: summary, alerts list, raw JSON toggle
- Filter: full runs only / all runs

---

## Project Card Component

```
┌─────────────────────────────────────┐
│ 🚧 IN_PROGRESS          ● high      │
│                                     │
│ SaboBingo                           │
│ sabobingo.com                       │
│                                     │
│ PWA bingo game for meetings         │
│                                     │
│ ✅ sabobingo.com  2 tasks  0 blockers│
│ Last activity: 20d ago              │
└─────────────────────────────────────┘
```

- Status badge top-left, priority dot top-right
- Domain with live health dot (green=200, red=fail, grey=unknown)
- Stale projects get a subtle amber border
- Blocked projects get a red left border
- Click → `/projects/:id`

---

## Auth

- Magic link via Supabase Auth
- Login page at `/login` — email input only
- Protected routes: everything except `/login`
- Session persisted in localStorage
- No self-signup — Jeremy's email is the only allowed user (enforce via RLS or email allowlist)

---

## Vera Integration

Vera's SKILL.md gets updated to write to Supabase instead of `projects.json`. She:

1. **Upserts** `projects` table on every run
2. **Inserts** a `vera_reports` row with her summary + alerts
3. **Inserts** `site_health` rows for each URL check
4. **Reads** `work_queue` for queued directives, processes them, marks done
5. **No longer** writes `projects.json` or runs `deploy.sh` — the app reads live from Supabase

Vera uses the **service_role key** (env var in her cron config).

---

## Data Migration

Seed the `projects` table from the existing `data/projects.json` on first deploy.  
Seed `ideas` from `data/ideas.json`.  
Include a `scripts/seed.ts` that reads both files and upserts into Supabase.

---

## Component Structure

```
src/
  components/
    layout/
      Sidebar.tsx         # nav: Dashboard / Projects / Queue / Ideas / Reports
      TopBar.tsx          # Vera status, last run, user avatar
    projects/
      ProjectCard.tsx
      ProjectTable.tsx
      ProjectDetail.tsx
    tasks/
      TaskList.tsx
      TaskRow.tsx
    queue/
      QueueBoard.tsx
      QueueCard.tsx
    ideas/
      IdeaBoard.tsx
      IdeaCard.tsx
    shared/
      Badge.tsx
      HealthDot.tsx
      AlertStrip.tsx
  pages/
    DashboardPage.tsx
    ProjectsPage.tsx
    ProjectDetailPage.tsx
    QueuePage.tsx
    IdeasPage.tsx
    ReportsPage.tsx
    LoginPage.tsx
  hooks/
    useProjects.ts
    useTasks.ts
    useBlockers.ts
    useQueue.ts
    useIdeas.ts
    useReports.ts
  lib/
    supabase.ts
  App.tsx
  main.tsx
```

---

## Design System

Dark theme. Consistent with the existing dashboard aesthetic.

```
Background:  #0f0f0f
Surface:     #1a1a1a
Border:      #2a2a2a
Foreground:  #f0f0f0
Muted:       #666
Primary:     #f59e0b  (amber — same as kbroscode.com)
Success:     #22c55e
Warning:     #f59e0b
Danger:      #ef4444
```

Sidebar: fixed left 240px. Top bar: 56px. Content area: scrollable.

---

## Deployment

Same S3 + CloudFront as today. `scripts/deploy.sh`:
```bash
npm run build
aws s3 sync dist/ s3://pm.kbroscode.com --delete
aws cloudfront create-invalidation --distribution-id EE4ELCGI4UZ2E --paths "/*"
```

---

## Acceptance Criteria

- [ ] Dashboard loads and shows all projects from Supabase
- [ ] Real-time: project card updates within 2s when Vera writes to DB
- [ ] Project detail shows tasks, blockers, health, vera notes
- [ ] Tasks and blockers can be added/resolved inline
- [ ] Work queue board functional — Jeremy can add directives
- [ ] Ideas funnel functional — drag to change stage
- [ ] Vera reports page shows history
- [ ] Auth: magic link login, protected routes
- [ ] Seed script populates projects + ideas from existing JSON
- [ ] `npm run build` → clean static output
- [ ] Deploy script works

---

## Out of Scope (v1)

- AJ account / multi-user
- Comments/activity log
- GitHub/GitLab integration (Vera handles that separately)
- Mobile app
- Email notifications from the app (Vera handles that)
- Metrics/velocity charts
