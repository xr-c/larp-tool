# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Next.js dev server at http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
npm run generate   # run the daily pipeline once (tsx scripts/generate-daily.ts)
```

There is no test runner, linter, or formatter configured. The pipeline itself
prints a run report (source/theme/idea counts, LLM call count, errors) — a
cached re-run should report **0 LLM calls**, which is the main correctness
signal to check after editing pipeline code.

## What this is

"Idea Desk" — a local, single-user Next.js (App Router) app that mines the
user's **Claude Code sessions** (`~/.claude/projects/`) and **browser history**
(read live from local browser DBs) over a rolling window and turns them into
ranked blog / LinkedIn post ideas stored in SQLite (`data.db`).

## Architecture

The pipeline (`lib/pipeline.ts`, `runDailyPipeline`) is the heart of the app:

```
extract → tag (LLM, cached per source) → cluster by shared tag → generate (LLM, cached per theme) → rank → SQLite
```

- **`lib/extract.ts`** — reads Claude session transcripts and browser history
  (`lib/browser-history.ts`) within `WINDOW_DAYS`, producing `Source`s of kind
  `session` or `web`. Noise domains are dropped.
- **`lib/tag.ts`** — tags each source with tags from the **fixed vocabulary**
  in `lib/config.ts` (`TAG_VOCAB`). The fixed set keeps grouping keys stable and
  cacheable. Tags are cached per-source in the `sources` table and never
  re-computed.
- **`lib/cluster.ts`** — groups tagged sources into `Theme`s by shared tag. A
  theme's `sourceKey` is a hash of its (sorted) member source IDs, so it is
  stable unless membership changes. Themes generally need a `session` member and
  ≥2 members.
- **`lib/generate.ts`** — for each **new** theme, generates both long (blog) and
  short (LinkedIn) ideas via two distinct prompts.
- **`lib/rank.ts`** — `rank_score = evidenceStrength(theme) × normalized
  interest`. Evidence is a saturating blend of session count, browsing volume,
  and recency.
- **`lib/deepseek.ts`** — the only LLM client: DeepSeek via its
  OpenAI-compatible `/chat/completions`. `chatJSON` requests strict JSON.
  `llmCallCount()` backs the "zero calls on cached re-run" check.

### The two-layer cache (the key invariant)

The pipeline is **idempotent** and cheap by design:

1. **Per-source tags** — a session/browsing rollup is tagged once and stored.
2. **Per-theme ideas** — keyed by `sourceKey`; a theme that already exists in
   the `themes` table is skipped entirely (no LLM call). `saveTheme` is written
   **after** the theme's ideas are persisted, so a mid-run failure never marks a
   theme "done" with no ideas.

When editing extract/tag/cluster, preserve `sourceKey` stability — changing how
IDs or tags are derived silently invalidates the whole cache and forces
regeneration.

### Persistence (`lib/db.ts`)

`better-sqlite3`, WAL mode, lazy singleton connection. Schema is created inline
with `CREATE TABLE IF NOT EXISTS`, and **column additions are done via inline
`PRAGMA table_info` migrations** in `db()` — follow that pattern when adding
columns rather than introducing a migration framework. Tables: `sources` (tag
cache), `themes` (idea cache), `ideas` (the output; carries status, favorite,
long/short `format`, and `needs_input` question/answer fields).

### Web surface (`app/`)

- `app/page.tsx` + `app/components/*` — the dashboard (idea rows, preview, rank
  view, favorites, date filter).
- `app/api/generate` — triggers `runDailyPipeline` (same code as `npm run
  generate`). `app/api/ideas`, `app/api/idea/[id]`, `app/api/answer` — read
  ideas, mutate a single idea (favorite/archive/finalize), and fold a user's
  answer back into a `needs_input` idea.

## Configuration

All runtime config resolves through `lib/config.ts`, loaded from `.env` (see
`.env.example`). `DEEPSEEK_API_KEY` is required; other vars override paths,
model, window size, and temperatures. Browser history sources are declared in
`config/browsers.json` (copy from `config/browsers.example.json`) — each source
has an `engine` (`chromium` | `firefox` | `json`) and a `path` to the browser's
history DB file; `~`/`$HOME` are expanded. Missing config falls back to a legacy
`history.json` export in the project root.
