# Deploying ArchLens to Vercel

The entire stack runs on free tiers. This guide takes you from local project to live production URL.

## The stack & what it costs

| Service | Role | Free tier | When it could cost money |
|---|---|---|---|
| **Vercel (Hobby)** | Hosting, API routes, CDN | 100GB bandwidth/mo, serverless functions incl. long-running AI route | Commercial use technically requires Pro ($20/mo). Heavy traffic exceeding bandwidth. |
| **Neon** | PostgreSQL | 0.5GB storage, autosuspends when idle | Storage >0.5GB or needing always-on compute (Launch plan ~$19/mo) |
| **Clerk** | Auth | 10,000 monthly active users | >10k MAU or advanced features (SSO/SAML for the "Team" tier) |
| **UploadThing** | File storage | 2GB total storage | >2GB of stored diagrams (delete old reviews to reclaim; deletes are wired in) |
| **Google Gemini** | AI analysis | Free tier with daily request + rate limits on `gemini-3.5-flash` | Sustained usage beyond free quota → enable billing, pay per token. **This is the most likely first cost** if the app gets real users. |

Mitigations already built in: deleting a review deletes its stored file (frees UploadThing space); the analyze endpoint only processes one job per review (no runaway AI spend); Neon autosuspend is free-tier normal (first request after idle takes a few seconds — `connect_timeout=15` handles it).

## Step 1 — Pre-flight (local)

```bash
npm run lint
npm run typecheck
npm run build     # must succeed before deploying
```

Also: delete `test-diagram.html` if you don't want it in the repo.

## Step 2 — Push to GitHub

```bash
git init
git add .
git commit -m "ArchLens — AI System Design Reviewer"
```

Create an empty repo on github.com, then:

```bash
git remote add origin https://github.com/<you>/archlens.git
git branch -M main
git push -u origin main
```

`.env` is gitignored — verify it is NOT in the commit (`git status` before committing).

## Step 3 — ROTATE YOUR KEYS (important)

Your current keys were shared in plain text during development. Before going live, regenerate:

1. **Clerk** → dashboard.clerk.com → API Keys → regenerate secret key
2. **Neon** → console.neon.tech → reset database password (update both URLs)
3. **UploadThing** → uploadthing.com dashboard → regenerate token
4. **Gemini** → aistudio.google.com/apikey → delete old key, create new

Update your local `.env` with the new values too.

## Step 4 — Import into Vercel

1. vercel.com → sign up with GitHub (free Hobby plan)
2. **Add New → Project** → import your `archlens` repo
3. Framework preset: **Next.js** (auto-detected). Build settings: leave defaults (`npm run build`; `prisma generate` runs via postinstall).

## Step 5 — Environment variables

In the import screen (or Settings → Environment Variables), add every key from `.env.example` with your production values:

```
NEXT_PUBLIC_APP_URL              → https://<your-project>.vercel.app
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
NEXT_PUBLIC_CLERK_SIGN_IN_URL              → /sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL              → /sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL → /dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL → /dashboard
DATABASE_URL                     → Neon POOLER url (with ?sslmode=require&connect_timeout=15)
DIRECT_URL                       → Neon direct url (same params)
UPLOADTHING_TOKEN
GEMINI_API_KEY
GEMINI_MODEL                     → gemini-3.5-flash
```

Click **Deploy**. First build takes a couple of minutes.

## Step 6 — Database schema in production

Your Neon DB already has the schema from development (`db:push`). If you ever start with a fresh database, run locally with production URLs in `.env`:

```bash
npm run db:push
```

## Step 7 — Clerk notes for production

- Your `pk_test_/sk_test_` keys work fine on the deployed app (Clerk "development instance") — good for demos and portfolio use. Users see a small "development mode" badge.
- For a real launch: Clerk dashboard → create a **production instance** (requires a custom domain, e.g. from a free subdomain or a ~$10/yr domain), copy the `pk_live_/sk_live_` keys into Vercel, and redeploy. This is Clerk's requirement, not a paid feature.

## Step 8 — Post-deploy verification

On the live URL:

1. Landing page loads; 3D hero renders and animates
2. Sign up → lands on dashboard
3. New review → Mermaid text → analysis completes (AI route works within Vercel's function limits)
4. New review → PNG upload → analysis completes (UploadThing works)
5. Review page: diagrams render, comparison works
6. Download PDF → diagrams embedded
7. Search + delete in History
8. Sign out → `/dashboard` redirects to sign-in

## Ongoing

- Every `git push` to `main` auto-deploys; PRs get preview URLs.
- Watch usage: Vercel dashboard (bandwidth), Neon (storage), UploadThing (storage), Google AI Studio (quota). All show current consumption on free dashboards.
