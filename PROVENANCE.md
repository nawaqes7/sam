# Provenance

This repository is a **clean-room reconstruction**. It was written from scratch
after observing the public behaviour of a live site. No private source code,
database dump, environment file, API key or server secret from that site was
used, requested or accessed.

## Method

1. Enumerated publicly served pages and routes (`robots.txt`, `sitemap.xml`,
   linked navigation, anonymous crawls).
2. Fetched the publicly served HTML, CSS and JS bundles to fingerprint the stack
   (framework, router, styling, icon set, database client). Only the public
   behaviour of the site was inspected; no embedded key was used to call any
   service.
3. Searched for an officially published repository. **None exists**: the project
   page describes the site as built on Lovable and deployed as a hosted app; no
   public GitHub/GitLab source, no published source archive, no licence file was
   located. Therefore **no file here is "retrieved original source."**
4. Re-implemented the observed feature set independently, with new naming, new
   copy, neutral branding and a new schema.

## File classification

| Path | Class | Notes |
| --- | --- | --- |
| `src/**` (all `.ts`/`.tsx`/`.css`) | reconstructed | Written for this repo. No upstream file was copied. |
| `src/data/seed.ts` | reconstructed | Books are public-domain titles + synthetic metadata. No upstream data. |
| `src/lib/store.ts` | reconstructed | Original in-browser persistence layer. |
| `src/api/supabase.ts` | reconstructed | Written against the Supabase JS public API. |
| `supabase/migrations/0001_init.sql` | reconstructed | New schema, new RLS. Not derived from any dump. |
| `public/**` | reconstructed | Generated SVG icons and wordmark. No upstream logo or artwork. |
| `index.html`, configs, `package.json` | reconstructed | Scaffolding. |
| `docs/RECON.md` | observation record | Facts observed on publicly served pages, with URLs. |
| `docs/SMOKE.md` | test log | Output of the local build/smoke run. |
| `README.md`, `PROVENANCE.md`, `LICENSE` | reconstructed | — |

**Retrieved originals: none.** There is no public release of the upstream
project's source; consequently nothing in this repository claims to be an
original file, a copy, a fork, or a mirror.

## Deliberate differences

- Name and wordmark: "Sam", not the upstream brand. Fonts: system serif/sans
  stacks, no upstream font files.
- Book covers: procedurally generated from a title hash. No upstream images.
- Reader map: an SVG projection from stored coordinates. No tile provider, no
  third-party map SDK, no key.
- Copy: rewritten. Structure of pages is informed by observed navigation only.

## Trademarks

No upstream trademark, logo or wordmark is reproduced. This is an unrelated
project that happens to address the same problem space.
