# Idea Desk

A local dashboard that mines your **Claude Code sessions** (`~/.claude/projects/`) and
**browsing history** (read directly from your browsers) from the last 7 days into ranked blog /
LinkedIn post ideas. Each idea card has a **source** (what you actually did), a **direction**
(what to write), and two justifications: why the source supports it, and why it's worth posting.

Some ideas hinge on context only you have (your motivation, how it felt, the stakes). Those
arrive as **needs-input** cards with a question + a text box — answer it and the idea is folded
back together and finalized (or rejected).

## Setup

```bash
npm install
cp .env.example .env
cp config/browsers.example.json config/browsers.json
cp config/tone-guide.example.md config/tone-guide.md
```

Edit `.env` and set `DEEPSEEK_API_KEY`. Edit `config/browsers.json` so each enabled source
points at a browser profile you actually use. Customize `config/tone-guide.md` with the voice
the AI should use when drafting posts. Like the other local config files, your personal tone
guide is ignored by Git; only `config/tone-guide.example.md` is committed.

## Use

```bash
npm run generate     # run the pipeline for the current rolling 7-day window
npm run dev          # open http://localhost:3000
```

Or click **Generate today's ideas** in the UI. Browsing history is read live from your browsers'
local databases each run — no manual export needed.

## Browser history sources

History is read directly (read-only, safe while the browser is open) from the browsers you
configure. Start from the committed example config:

```bash
cp config/browsers.example.json config/browsers.json
```

Each source declares an `engine` and a `path` to the browser's history DB:

| Engine | Browsers | DB file (inside the profile dir) |
|---|---|---|
| `chromium` | Chrome, Dia, Brave, Edge, Arc | `History` |
| `firefox`  | Firefox, Zen | `places.sqlite` |
| `json`     | legacy "Quick Chrome History Export" | the exported `history.json` |

```json
{
  "sources": [
    { "name": "Dia", "engine": "chromium",
      "path": "~/Library/Application Support/Dia/User Data/Default/History", "enabled": true },
    { "name": "Zen", "engine": "firefox",
      "path": "~/Library/Application Support/zen/Profiles/<id>.Default (release)/places.sqlite", "enabled": true }
  ]
}
```

- `~` / `$HOME` are expanded; point `path` at the DB **file** directly.
- To find a profile: Chromium browsers live under `~/Library/Application Support/<Browser>/User
  Data/<Profile>/History`; Firefox-family under `~/Library/Application Support/<browser>/Profiles/
  <id>/places.sqlite`. Pick the profile you actually browse in.
- `"enabled": false` skips a source without deleting it. A missing/broken path just logs a
  warning and is skipped — other sources still run.
- If `config/browsers.json` is absent, the app falls back to a legacy `history.json` export in the
  project root (if present).

## How it works

```
extract → tag (LLM, cached per source) → cluster by shared tag → generate (LLM) → rank → SQLite
```

- **Rolling window, daily.** Re-run each day; new activity combines with historical activity.
- **Two-layer cache** keeps it stable and cheap:
  1. *Per-source tags* — each session/browsing-rollup is tagged once (from a fixed vocabulary in
     `lib/config.ts`) and never re-tagged.
  2. *Per-theme ideas* — a theme is keyed by a hash of its member sources; ideas are generated
     once per unique combination. Unchanged combinations are skipped, so re-running makes **zero
     LLM calls** until your activity changes.
- **Ranking** = `evidence_strength × interest`, where evidence comes from data volume
  (session count, browsing volume, recency) and interest is scored 1–10 by the LLM.
- Ideas are **date-stamped** at generation and stored forever; the date filter shows any day.

## Schedule it (optional)

Run daily via cron (macOS `launchd` works too):

```cron
0 9 * * *  cd /path/to/blog-creativity-tool && /usr/bin/env npm run generate
```

## Config

Runtime settings live in `.env` (copy from `.env.example`). Supported variables:
`DEEPSEEK_API_KEY` (required), `DEEPSEEK_BASE_URL`, `DEEPSEEK_MODEL`, `WINDOW_DAYS`,
`CLAUDE_PROJECTS_DIR`, `DB_PATH`, `BROWSERS_CONFIG`, `HISTORY_PATH`, `GEN_TEMPERATURE`, and
`TAG_TEMPERATURE`. Browser history sources live in `config/browsers.json` (see above).
The drafting voice lives in `config/tone-guide.md` (copy from
`config/tone-guide.example.md`). The fixed tag vocabulary is in `lib/config.ts`.
