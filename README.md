<div align="center">

# 🔍 ArchLens — AI System Design Reviewer

**Upload an architecture diagram. Get a principal-engineer-grade review in under a minute.**

Scalability · Reliability · Security · Bottlenecks · Single Points of Failure · Trade-offs — plus a redesigned architecture you can act on.

**[✨ Live Demo](https://arch-lens-80yveubmq-arch-lens.vercel.app/)**

![Next.js](https://img.shields.io/badge/Next.js%2015-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React%2019-087EA4?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20v4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Gemini](https://img.shields.io/badge/Google%20Gemini-4285F4?logo=googlegemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed%20on%20Vercel-000000?logo=vercel&logoColor=white)

<br/>

![ArchLens landing page](docs/screenshots/landing_page.png)

</div>

---

## What it does

ArchLens accepts a software architecture in any of four forms — **PNG**, **JPG**, **PDF**, or raw **Mermaid source** — and runs it through a vision-capable LLM (Google Gemini) with structured prompting. The result is a rigorous, schema-validated engineering review:

- **Overall score (0–10)** with a calibrated rubric — 9+ is rare, weak designs score low
- **8 category ratings** (★1–5 each): scalability, reliability, availability, performance, security, maintainability, cost efficiency, fault tolerance
- **Detected issues** ranked `critical → low`, each tied to what's actually in the diagram
- **Prioritized recommendations** (high / medium / low) with effort estimates
- **Architecture trade-offs** — honest pros *and* cons
- **Suggested cloud architecture** naming real managed services
- **Two Mermaid diagrams**: a faithful reconstruction of your original, and an **improved redesign** implementing the high-priority recommendations — viewable side by side
- **PDF export** with the rendered diagrams embedded

The evaluation covers 21 dimensions including caching opportunities, database/API bottlenecks, missing redundancy, load balancing, monitoring, logging, disaster recovery, and CI/CD readiness.

## Feature tour

| Area | Highlights |
|---|---|
| **Landing page** | Interactive 3D distributed-system scene (React Three Fiber) — hover a service to illuminate its dependencies; animated sections, FAQ, testimonials |
| **Auth** | Clerk — sign-up/sign-in, protected dashboard and APIs via middleware |
| **Dashboard** | Stats overview, recent reviews, skeleton loading states, dark-first design |
| **Upload** | Drag & drop (PNG/JPG ≤8MB, PDF ≤16MB) with progress, or paste Mermaid text |
| **Analysis** | Live progress phases, polling that survives reloads, automatic retry on invalid AI output, graceful failure with one-click retry |
| **Report** | Animated score gauge, star ratings, severity-sorted issues, diagram comparison with copy-source |
| **History** | Debounced URL-synced search, pagination, delete with confirmation (removes stored file too) |
| **Export** | Server-generated A4 PDF (`@react-pdf/renderer`) with client-rasterized diagram images |

> ArchLens is currently **fully free to use** — no paid tiers.

## Screenshots

| Dashboard | AI Review Report |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Review report](docs/screenshots/review.png) |

| Diagram Comparison | Review History |
|---|---|
| ![Original vs improved architecture](docs/screenshots/diagram_compare.png) | ![Searchable history](docs/screenshots/history.png) |

## Architecture

```mermaid
flowchart TB
  subgraph client["Browser"]
    ui["Next.js App Router UI<br/>React 19 · Tailwind v4 · Framer Motion"]
    r3f["3D Hero Scene<br/>React Three Fiber (lazy chunk)"]
    mmd["Mermaid.js renderer<br/>(lazy chunk, SVG to PNG for export)"]
  end

  subgraph vercel["Vercel — Next.js API Routes"]
    api["/api/reviews · CRUD"]
    analyze["/api/reviews/id/analyze<br/>atomic job claim"]
    upload["/api/uploadthing"]
    exportr["/api/export/id · PDF"]
  end

  clerk["Clerk<br/>Authentication"]
  ut["UploadThing<br/>File storage"]
  neon[("Neon<br/>PostgreSQL + Prisma")]
  gemini["Google Gemini<br/>Vision + structured JSON"]

  ui --> api & analyze & upload & exportr
  ui -.protected by.-> clerk
  vercel -.verifies session.-> clerk
  upload --> ut
  analyze -->|"fetch diagram"| ut
  analyze -->|"image/PDF/Mermaid + system prompt"| gemini
  gemini -->|"JSON, validated with zod"| analyze
  api & analyze & exportr --> neon
```

### Review lifecycle

```mermaid
sequenceDiagram
  participant U as User
  participant App as Next.js
  participant DB as PostgreSQL
  participant AI as Gemini

  U->>App: Upload diagram / paste Mermaid
  App->>DB: create Review (PENDING)
  U->>App: lands on review page
  App->>DB: claim job (PENDING→PROCESSING, atomic)
  App->>AI: system prompt + diagram
  AI-->>App: structured JSON review
  App->>App: validate against zod schema<br/>(1 retry with error feedback)
  App->>DB: store result (COMPLETED) or error (FAILED)
  App-->>U: full report — scores, issues,<br/>recommendations, improved diagram
```

### Key design decisions

- **One schema to rule them all** — `src/types/review.ts` defines the `ReviewResult` zod schema. The AI prompt mirrors it, Gemini's output is validated against it before persistence, and the UI/PDF only ever render validated data. Invalid AI output triggers **one self-correcting retry** with the exact validation errors fed back.
- **Users live in Clerk, not Postgres** — reviews reference the Clerk `userId`; no user-sync webhook, one less failure mode. Every query is tenant-scoped.
- **Race-safe analysis** — jobs are claimed via conditional `updateMany` (`PENDING/FAILED` → `PROCESSING`), so two tabs can't double-process; stuck jobs (>5 min) are reclaimable.
- **Explicit lifecycle** — `PENDING → PROCESSING → COMPLETED | FAILED`, surfaced honestly in the UI with retry.
- **Heavy libraries stay off the critical path** — Three.js and Mermaid load as lazy client chunks; the landing page and report are interactive before they arrive.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript (strict) |
| Styling | Tailwind CSS v4, shadcn/ui (new-york), Framer Motion, Lucide icons |
| 3D | Three.js + React Three Fiber |
| Auth | Clerk |
| Database | PostgreSQL (Neon) + Prisma ORM |
| Storage | UploadThing |
| AI | Google Gemini (`gemini-3.5-flash`) via `@google/genai` — vision + JSON output |
| Diagrams | Mermaid.js v11 |
| PDF | `@react-pdf/renderer` (serverless-safe) |
| Validation | zod (env vars, API bodies, AI output) |
| Hosting | Vercel |

## Project structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── (auth)/                     # Clerk sign-in / sign-up
│   ├── dashboard/
│   │   ├── page.tsx                # Stats + recent reviews
│   │   ├── new/                    # Upload flow
│   │   └── reviews/                # History + [id] report page
│   └── api/
│       ├── reviews/                # POST create · GET status · DELETE
│       │   └── [id]/analyze/       # POST run AI analysis
│       ├── uploadthing/            # File upload routes
│       └── export/[id]/            # GET/POST PDF export
├── components/
│   ├── marketing/                  # Landing sections + three/hero-scene
│   ├── dashboard/                  # Sidebar, cards, search, delete
│   ├── review/                     # Report, diagrams, score ring, runner
│   ├── upload/                     # Drag & drop + Mermaid form
│   └── ui/                         # shadcn/ui primitives
├── lib/
│   ├── ai/                         # Gemini client + system prompt
│   ├── data/reviews.ts             # Tenant-scoped queries
│   ├── pdf/report-pdf.tsx          # PDF document
│   ├── db.ts · env.ts · utils.ts
└── types/review.ts                 # ⭐ ReviewResult schema (core contract)
prisma/schema.prisma                # Review model + lifecycle enums
```

## Getting started

**Prerequisites:** Node 20+, plus free accounts at [Clerk](https://clerk.com), [Neon](https://neon.tech), [UploadThing](https://uploadthing.com), and [Google AI Studio](https://aistudio.google.com).

```bash
git clone https://github.com/AmlanWTK/ArchLens.git
cd ArchLens
npm install
cp .env.example .env    # fill in your keys (see table below)
npm run db:push         # sync schema to your Postgres
npm run dev             # http://localhost:3000
```

### Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | App URL (`http://localhost:3000` in dev) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | Clerk API keys |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `..._SIGN_UP_URL` | `/sign-in` · `/sign-up` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` / `..._SIGN_UP_...` | `/dashboard` |
| `DATABASE_URL` | Postgres **pooled** connection (Neon pooler host, `?sslmode=require&connect_timeout=15`) |
| `DIRECT_URL` | Postgres direct connection (used by Prisma schema pushes) |
| `UPLOADTHING_TOKEN` | UploadThing app token |
| `GEMINI_API_KEY` | Google AI Studio key |
| `GEMINI_MODEL` | `gemini-3.5-flash` (default) |

Server env vars are validated with zod at first use (`src/lib/env.ts`) — missing keys fail fast with a readable error.

## API reference

All routes require a Clerk session (enforced in `src/middleware.ts`) and are scoped to the authenticated user.

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/reviews` | Create a review. Body (discriminated union): `{ kind: "file", title, sourceType: "PNG"\|"JPG"\|"PDF", fileUrl, fileKey, fileName }` or `{ kind: "mermaid", title, source }` → `201 { id }` |
| `GET` | `/api/reviews/:id` | Lightweight status: `{ status, error, overallScore }` — polled during analysis |
| `DELETE` | `/api/reviews/:id` | Delete review + its stored file |
| `POST` | `/api/reviews/:id/analyze` | Run AI analysis. Atomically claims the job; returns `{ status: "COMPLETED" \| "PROCESSING" \| "FAILED" }` |
| `POST` | `/api/export/:id` | Generate PDF. Optional body `{ originalPng, improvedPng }` (client-rasterized diagrams, embedded as images) |
| `GET` | `/api/export/:id` | PDF without embedded images (fallback) |
| `GET/POST` | `/api/uploadthing` | UploadThing file router (`diagramUploader`: PNG/JPG ≤8MB, PDF ≤16MB) |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` / `typecheck` | ESLint · `tsc --noEmit` |
| `npm run db:push` / `db:studio` | Prisma schema sync · data browser |

## Deployment

The entire stack deploys on **free tiers** — Vercel Hobby, Neon (0.5GB), Clerk (10k MAU), UploadThing (2GB), Gemini free quota. See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the step-by-step guide, the cost table documenting exactly when each service could start charging, and the production checklist (key rotation, Clerk production instance, post-deploy verification).

## Security notes

- Strict security headers (`X-Frame-Options`, `nosniff`, referrer & permissions policies), `poweredByHeader` disabled
- Every DB query filtered by the authenticated `userId` — no cross-tenant access
- All API input validated with zod; AI output validated before it touches the DB or UI
- Uploaded files deleted from storage when a review is deleted
- Secrets only in environment variables; `.env` is gitignored

## License

MIT — use it, fork it, ship it.

---

<div align="center">
Built with Next.js 15 · Powered by Google Gemini · <a href="https://arch-lens-80yveubmq-arch-lens.vercel.app/">Try it live</a>
</div>
