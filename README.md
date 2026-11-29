# Sam — a social platform for deep readers

An independent, clean-room rebuild of the feature surface of a social reading platform:
shelves, reading progress, reader profiles, groups, essays, quotes, serial fiction,
research papers, messaging, notifications and a map of readers.

**Nothing in this repository is copied source code from any private project.** See
[`PROVENANCE.md`](./PROVENANCE.md) for a per-file audit. The only externally retrieved
artefacts are publicly served observation data (route list, feature list, stack
fingerprint) recorded in `docs/RECON.md`.

- Stack: Vite · React 18 · TypeScript · Tailwind CSS · React Router · lucide-react
- Backend: pluggable. Default `mock` (browser-local, zero setup). Optional `supabase`.
- Vibe: neutral placeholder branding (the "Sam" wordmark and generated covers), no
  third-party analytics, no map tiles, no external image CDN.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

Demo accounts (mock backend only, created on first load):

| Account | Email | Password |
| --- | --- | --- |
| Aarav (admin) | `aarav@sam.local` | `demo1234` |
| Meera | `meera@sam.local` | `demo1234` |
| Daniel (moderator) | `daniel@sam.local` | `demo1234` |

The sign-in page has a "Fill demo credentials" button.

## Backend modes

`VITE_BACKEND` selects the data layer at build time.

### 1. `mock` (default)

Everything lives in `localStorage` under `sam.db.v2` and `sam.session.v2`.
Full read/write behaviour: auth, shelves, progress, posts, comments, likes,
follows, articles, groups, quotes, stories, research moderation, messages,
notifications, settings, admin. No network calls. Reset from Settings → Data.

This is a real functional backend for development and demos — not a fixture
that returns canned HTML. It is clearly flagged in the UI and in Settings.

### 2. `supabase`

```bash
cp .env.example .env
# VITE_BACKEND=supabase
# VITE_SUPABASE_URL=https://<project>.supabase.co
# VITE_SUPABASE_ANON_KEY=<anon key — never the service_role key>
```

Then apply the schema:

```bash
supabase link --project-ref <ref>
supabase db push          # runs supabase/migrations/0001_init.sql
```

`supabase/migrations/0001_init.sql` creates the tables, triggers, indexes and
row-level security policies for: `profiles`, `books`, `shelf_items`,
`reading_progress`, `posts`, `comments`, `likes`, `follows`, `articles`,
`groups`, `group_members`, `quotes`, `stories`, `story_parts`, `research_papers`,
`collections`, `conversations`, `messages`, `notifications`, `settings`,
`feedback`. RLS is enabled on every table; policies are written per role
(`anon` read-only on public content, `authenticated` for own rows,
`is_admin()` helper for moderation).

`src/api/supabase.ts` implements the same interface as the mock adapter. It is
type-checked but has not been exercised against a live project — treat it as a
starting point and test the flows you actually need.

## Project layout

```
src/
  api/supabase.ts        Supabase adapter (same interface as the mock)
  components/            ui.tsx primitives, book.tsx, social/PostCard.tsx, layout/
  context/AuthContext.tsx
  data/seed.ts           seed catalogue + demo accounts
  lib/api.ts             adapter selector (VITE_BACKEND)
  lib/store.ts           mock backend: schema, persistence, all operations
  lib/types.ts           domain types
  lib/slug.ts, cn.ts, useAsync.ts
  pages/                 one file per route (35 pages)
public/                  manifest, icons, site-bootstrap.js (theme + SPA redirect)
supabase/migrations/     schema + RLS
docs/RECON.md           what was publicly observable, and how
docs/SMOKE.md           route smoke-test log
```

## Routes

`/` `/library` `/book/:id` `/discovery` `/genres(/:slug)` `/authors` `/map`
`/social` `/activity` `/groups(/:id)` `/reader/:id` `/articles(/:slug)`
`/articles/write` `/articles/edit/:id` `/articles/my` `/quotes` `/stories(/:id)`
`/research-papers(/submit)` `/signin` `/signup` `/reset-password` `/bookshelf`
`/dashboard` `/reading-stats` `/notifications` `/messages` `/settings` `/admin`
`/feedback` `/about` `/help-center` `/privacy` `/cookies`
`/community-guidelines` `/open-source-licenses` `/dmca` `/scientists`
`/social-activists` `/freedom-fighters` `/life-stories` `/community-stories`
`/from-page-to-screen` `/events` `/publishers` `/news` `/blog`

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Vite dev server, port 5173 |
| `npm run build` | `tsc -b && vite build` → `dist/` |
| `npm run preview` | serve `dist/` on port 4173 |

## Licence

MIT. See `LICENSE`.
