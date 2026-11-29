# Reconnaissance record

Only publicly served resources were used. No credential, embedded key, private
endpoint, database or admin area was accessed, and no private data was read.

## Observed public surface

Source site: `https://www.sahadhyayi.com/` (project page:
`madewithlovable.com/projects/sahadhyayi-a-social-platform-for-deep-readers`).

- `GET /` → HTTP 200, single-page app shell.
- `GET /robots.txt` → disallows `/admin`, `/dashboard`, `/profile`, `/settings`,
  `/bookshelf`, `/articles/my`, `/articles/write`, `/signin`, `/signup`, `/auth`,
  `/confirm-email`, `/functions/v1/`; allows discovery routes.
- `GET /sitemap.xml` → lists `/library`, `/articles`, `/authors`, `/book/`,
  `/blog`, `/groups`, `/games`, `/discovery`, `/quotes`, `/community-stories`,
  `/life-stories`, `/help-center`, `/community-guidelines`.
- HTML head: Open Graph/Twitter tags, canonical, `manifest.json`, a
  preconnect to a Supabase project host, and one hashed CSS + one hashed JS
  asset (standard Vite output).

## Stack fingerprint (from public assets)

- React SPA, client-side routed (bundle contains a route table).
- Tailwind CSS (utility class output, `--tw-*` custom properties).
- `lucide-react` icons.
- `@supabase/supabase-js` present; data access via `.from(...)` table calls,
  i.e. PostgREST over the anon key, no custom RPC surface observed.
- No server-rendered pages; no sourcemaps served publicly
  (`*.js.map` answered 200 with the SPA shell, i.e. the host's catch-all route,
  not an actual map).

## Route inventory observed

Home; `/library`, `/book/:id`, `/books/:id`, `/bookshelf`, `/discovery`,
`/genres/:slug`, `/authors`, `/author/:slug`, `/author-profile/:authorName`,
`/map`, `/reader-map`, `/reader/:id`, `/social` (+ reels sub-routes), `/activity`,
`/groups`, `/groups/:id`, `/articles`, `/articles/:slug`, `/articles/write`,
`/articles/edit/:id`, `/articles/my`, `/blog`, `/journal`, `/quotes`, `/stories`,
`/stories/:id/part/:n`, `/research-papers`, `/research-papers/submit`,
`/research-network/:id`, `/scientists`, `/social-activists`,
`/freedom-fighters`, `/life-stories`, `/community-stories`,
`/from-page-to-screen`, `/events`, `/publishers`, `/news`, `/games`,
`/signin`, `/signup`, `/reset-password`, `/confirm-email`, `/dashboard`,
`/reading-stats`, `/notifications`, `/messages`, `/settings`, `/profile`,
`/admin` (+ sub-pages), `/feedback`, `/help-center`, `/about`, `/privacy`,
`/cookies`, `/community-guidelines`, `/open-source-licenses`, `/dmca`.

## Feature inventory observed

Accounts and sessions; reader profiles with location; shelves with four states
and percentage progress; ratings; posts with comments and likes; follows;
groups with a shared book and a discussion; long-form articles with drafts;
quotes; serial fiction in parts; research submission with moderation; direct
messages; notifications; preferences (theme, goals, visibility); an admin area
for roles and content moderation; a reader map; discovery surfaces by genre,
author, place, quote and story.

## What was NOT obtained, and why

| Item | Status | Reason |
| --- | --- | --- |
| Upstream source repository | not found | No public repo, archive or licence published. |
| Source maps (`*.map`) | unavailable | Host returns the SPA shell for unknown paths. |
| Database schema / dump | not obtained | Private; out of scope. |
| Embedded API keys | not used | Prohibited; only public behaviour observed. |
| Upstream images, logo, fonts | not copied | Copyrighted; replaced with neutral placeholders. |

Consequence: every implementation file in this repository is **reconstructed**.
