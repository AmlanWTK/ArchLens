# ArchLens — AI System Design Reviewer

Upload an architecture diagram (PNG / JPG / PDF / Mermaid) and receive a structured, AI-powered engineering review: scalability, reliability, security, bottlenecks, trade-offs, and an improved Mermaid architecture.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui (new-york), Framer Motion |
| Auth | Clerk |
| Database | PostgreSQL + Prisma |
| Storage | UploadThing |
| AI | Google Gemini (vision + structured JSON output) |
| Diagrams | Mermaid.js |
| Deploy | Vercel |

## Architecture

```
src/
├── app/                        # App Router
│   ├── (marketing)/            # Public: landing page          [CP2]
│   ├── (auth)/                 # Clerk sign-in / sign-up       [CP2]
│   ├── dashboard/              # Protected app                 [CP3+]
│   │   ├── reviews/[id]/       # Review detail                 [CP6]
│   │   └── new/                # Upload flow                   [CP4]
│   ├── api/
│   │   ├── uploadthing/        # Upload routes                 [CP4]
│   │   ├── reviews/            # CRUD + analyze                [CP5-8]
│   │   └── export/             # PDF export                    [CP9]
│   ├── layout.tsx              # Root layout, fonts, theme
│   ├── page.tsx                # Placeholder → landing in CP2
│   └── globals.css             # Design tokens (dark-first)
├── components/
│   ├── ui/                     # shadcn/ui primitives
│   ├── marketing/              # Landing sections
│   ├── dashboard/              # App components
│   ├── review/                 # Score cards, issues, diagrams
│   └── shared/                 # Logo, theme toggle, etc.
├── lib/
│   ├── env.ts                  # zod-validated env vars
│   ├── utils.ts                # cn(), formatters
│   ├── db.ts                   # Prisma singleton              [CP3]
│   ├── ai/                     # Gemini client + prompts       [CP5]
│   └── uploadthing.ts          # Upload helpers                [CP4]
├── types/
│   └── review.ts               # ReviewResult zod schema (core contract)
└── hooks/                      # Client hooks
prisma/
└── schema.prisma               # Review model
```

**Key design decisions**

- **Users live in Clerk**, not in Postgres. Reviews reference `userId` (Clerk id) — no user-sync webhook needed, one less failure mode.
- **`ReviewResult` zod schema is the single contract** between AI, DB (`Json` column), and UI. Gemini output is validated before persistence; the UI never sees an unvalidated shape.
- **Review lifecycle** is explicit (`PENDING → PROCESSING → COMPLETED | FAILED`) so the dashboard can show progress and failures honestly.
- **Route groups** separate marketing (static, public) from the app (dynamic, authed) for clean layouts and caching behavior.

## Setup

```bash
npm install
cp .env.example .env   # fill in keys
npm run db:push        # sync schema to your Postgres
npm run dev
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) — the full stack (Vercel, Neon, Clerk, UploadThing, Gemini) deploys on free tiers.

## Scripts

- `npm run dev` — dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
- `npm run db:push` / `db:studio` — Prisma
