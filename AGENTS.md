Write replies and commit messages in short, plain sentences. Be concise.

# AGENTS.md
Guidance for coding agents in this repo. Keep instructions short; prefer facts over prose.

## Project Stack
- Runtime: TypeScript (Next.js)
- ORM: Drizzle (migrated from Prisma, which was migrated from Supabase)
- Database: PostgreSQL with PostGIS on Hetzner VPS, accessed via PgBouncer with TLS
- Hosting: Hetzner VPS (game at play.critterconnect.org, website at critterconnect.org, database/services); local `npm run dev` in WSL for development
- Docs: `README.md`, `docs/` (Markdown)

## Important: Prefer Simplicity
When implementing solutions, prefer the simplest approach that works. Do not over-engineer with excessive fallbacks, complex verification chains, or multi-layer abstractions. If the user asks for something straightforward, implement it straightforwardly. Ask before adding complexity.

## Database Access
- Codex and Claude Code use the installed `postgres-tunnel` skill for WSL database work.
- `DATABASE_URL` (agents, scripts, dev servers) goes through TLS PgBouncer on port 6432; the live app connects as `critter_app` straight to the db container (`deploy/app.env.example`).
- WSL agents inspect/query raw Postgres through `127.0.0.1:55432` via the SSH tunnel.
- Windows/QGIS uses a separate Windows-local tunnel on port 5433; agents do not use it.
- Do not set up a new database MCP server.
- Do not add `?pgbouncer=true` (invalid for `psql`/postgres.js; causes introspection issues).
- Always use the `DATABASE_URL` from environment, never hardcode connection strings.
- Credentials, SSH or firewall work: read `docs/DEPLOY.md#hardening-status-2026-09-26` first (password rotated; SSH keys only; UFW enabled; remaining owner tasks).

## Two Machines (WSL + Oracle VPS)
GitHub `origin` is the hub between the owner's WSL clone and the agents' Oracle VPS clone (`/srv/critter-ai/critter-connect`); only pushed work exists on the other machine.
- Agent work: one issue (`ready-for-agent`) per branch `agent/<slug>`, cut from fresh `origin/main`; rebase on `origin/main` before the PR; push and open a PR via `gh`; the owner merges, except that once every check passes a mission on the VPS merges its own PR at its end, and a chat session the owner is typing to may merge without asking, unless the owner has paused or held that work (owner, 2026-11-01). GO comes only from the owner.
- A Markdown-only PR has no checks because CI skips it; that doesn't block merging.
- One area per branch at a time (e.g. one agent in `src/game/` board rules) so PRs merge clean.
- Push before you stop, WIP included (as a branch).
- Before reading or changing code, run `git fetch origin --prune`. If it fails, say freshness is unverified.
- New work: branch from `origin/main`. Clean `main`: `git pull --ff-only`. Questions about the latest code: read `origin/main`, not the checkout, if they differ.
- Existing branch: keep its work and compare it with `origin/main`; bring updates in on purpose. Never plain `git pull` on it, and never reset or force-push just to catch up.
- Say which branch and commit you're working from.
- Deploying: `npm run deploy` ships `origin/main`. `curl https://play.critterconnect.org/version.txt` says which commit is live; no SSH needed. The stamp trails `origin/main` when newer commits skip the game; `git diff --stat <stamp> origin/main` shows whether a deploy is due. Agents may deploy without asking (owner, 2026-11-01), from WSL or as `deploy critter-connect` on the Oracle VPS, unless the owner has paused that work.
- Owner only, from WSL: the prod content build (`npm run content -- build --target phaser_june`) after a content PR merges.
- VPS DB is the live `phaser_june` (owner, 2026-11-01), as in WSL, so writes reach real players. Before a schema change or bulk write, take a fresh dump (`deploy/backup/pg-backup.sh` on the server). Route: `docs/DATABASE_ACCESS.md#agents-on-the-oracle-vps`.

## Repo Quick Start
- Install: `npm install`
- Dev: `npm run dev` (http://localhost:8080)
- Globe basemaps: `npm run clue:world-map`
- Build + serve: `npm run build && npm run serve`
- Typecheck: `npm run typecheck`
- Lint: `npm run lint` (eslint + cc theme check `scripts/check-theme.mjs`; must exit 0; `react-hooks/set-state-in-effect` is off by design, see `eslint.config.mjs`)
- Env (`.env.local`): `DATABASE_URL`.

## Where Things Live
The app is three screens: a globe to pick a continent or an animal group (`/`), the game (`/explore`, optional `?place=`, `?group=` or `?chapter=`, and `?seed=`; `/clue-match` and `/login` redirect) and a chapter's home (`/review/?chapter=turtles`: reviews, final match, badge; the globe's Turtles card leads there). Guide: `docs/CLUE_MATCH.md` (its Rules section: the current rules in short); terms: `CONTEXT.md`; design and decisions: `plans/044-animal-board.md` and the frozen 044-0 paper `docs/ANIMAL_BOARD_PAPER.md`.
- Globe: `src/pages/index.tsx` -> `src/components/globe/` (`GlobeScreen` shell, `Globe` MapLibre globe, `GlobeTabs` Continents / Animal groups, `choices` what each tab offers, `PlaceList`, `PlaceCard` animals + the player's averages there + play). `globeSpin.ts`: the slow spin pauses on any input, resumes after 3 s idle, holds while a place is picked (a group isn't one); dev builds expose the map as `window.__globe` for e2e. Data `GET /api/places`, `/api/places/outline` (`src/lib/places.ts`, `clue_match_places` view). Pure helpers `src/clueGame/places.ts`.
- Game UI: `src/pages/explore.tsx` -> `src/components/ExploreScreen.tsx` (`?chapter=` -> `ChapterPlay`, else a continent's, a group's or everyone's rounds) -> `src/components/animalBoard/` (`AnimalGame` shell, `useAnimalSession` state + board wiring, `EvidenceGrid`, `useCellSelection` dragging over hidden answers to guess several at once, `CategoryDots` the five dots right guesses fill (`playDots` how they fill), `GuideCard` the card during a round with `useCardStops` its drag (the round-end card's too) and `useCardCover` what it covers, `RoundEndSheet`, `AnimalSheets` the other sheets, `useShownOrders` gem flight; the picture panel over the grid, the same in every round: `RoundPanel`, `usePanelFocus`, pictures `CluePicture` (frames) + `signDrawings` + `tagDrawings` + `RegionMap`; adding one: `docs/CONTENT_SOURCES.md#adding-a-drawing`). Shared pieces in `src/components/clueGame/` (`Sheet` drawer, `AnimalPage` one page for the round-end card and the journal, `JournalSheet` + `JournalOverview` + `JournalDots` + `JournalAverages`, `useJournal` on-device journal, `useFinishedRounds` each finished round and `useRightGuesses` each right guess kept once on the device, `useUnits` the "Pounds and feet" switch: every measurement shown goes through it, `useRanges`, `PhaserGame` board host, `GlossaryText`, `RangeMap`). Client GETs share `src/lib/getJson.ts` (cached per page load); the pictures on cards and in the journal load only through `src/lib/pictures.ts` (the journal asks for all, a round for its five at the deal; what shows them only draws).
- Chapters (primer -> board -> review, 3 rounds, on `/explore/`; then the final match on `/review/`): in `src/clueGame/`, data `chapters.ts`, proofs `chapterRules.ts` (a chapter the records no longer prove doesn't open: "being updated"), steps `chapterRun.ts`, the review's clue grid + mystery card `chapterCompare.ts` (from the records: nothing to author), match + badge `chapterMatch.ts`, words `turtles.copy.json` (by Gemini: don't reword by hand), their limits `chapterCopy.ts`. Screens `src/components/chapter/` (`ChapterPlay`, `ReviewScreen`; `ClueGrid` and `MysteryProfile` by Gemini); the board is `AnimalGame` given a `ChapterBoard`. Run, board and match live in the tab, badges and met animals on the device. Writing one: `docs/CONTENT_SOURCES.md#writing-a-chapter`.
- Rules (pure): `src/clueGame/` (`origin` what rounds are dealt from: a continent, an animal group or everywhere, `animalBoard` round rules, `dealer` which animals and questions a round gets, `animalSession` trail/score/streak, `questionMatch` questions + book, `questionMatchContent` content -> rules data, `signs` sign vocabulary + checks, `regions`, `animalPage` the page as data, `progress` counts per group, `averages` moves per find and rounds found, `categoryDots` what right guesses fill, `units` metric text to US, `spoilers` what a running round keeps back (the only place that decides it), `guideSections`, `roundPanel` what the picture panel shows next, which picture + its words, `regionMap` its map (shapes `regionShapes.json`, generated by `npm run clue:world-map`); plus glossary, journal, speciesInfo, worldMap, and the content checks traits, deduction, validatePool). Balance bot (gameplay sim, rule experiments): `scripts/balance-044.ts`.
- Board: `src/game/` (flat). `main.ts` boots `ClueBoardScene.ts` (loads gem SVGs, reports matches). `BoardModel.ts` rules incl. toys (pure), `BoardView.ts` sprites + animation, `toyTextures.ts`, `sfx.ts` (synth sounds, off by default), `BoardController.ts` swipe/tap/keyboard swaps, cascade loop. React <-> Phaser via typed `EventBus.ts` (its `EventPayloads` map lists the events); the screens also import `sfx.ts` and `debugBridge.ts` directly. Dev bridge `window.__cc` (`debugBridge.ts`).
- Data: `GET /api/clue-game/pool` (`src/lib/cluePool.ts`), `/api/clue-game/ranges` (every range, for globe and journal; no parameter, so requests never tell what a player found). One client, `src/db/index.ts` (Drizzle over postgres.js, no models); every query is raw SQL (`docs/DRIZZLE_ORM_GUIDE.md`). Schema baseline `db/schema.sql` (no migration history; change the DB, then update the file and the map `docs/DATABASE_SCHEMA.md`; `db/analysis/schema-check.sql` prints live to compare). Scripts connect via `scripts/connect.ts`, except `scripts/db` (psql) and `scripts/import-natural-earth.mjs`.
- Website (critterconnect.org, plan 051): `src/site/` (pages, `Layout`, `config.ts`, shots) -> static HTML via `npm run site:build` (`scripts/site.mjs`, out/site), preview `npm run site:serve` (:3101), test `npm run e2e:site`. No Next there (ESLint guard). Served from the caddy image (`Dockerfile` stage `caddy`, `deploy/Caddyfile`); `deploy/check.sh` checks play., apex and www. Guide `docs/DEPLOY.md#the-website`.
- Content: profiles in `db/content/animals/*.json`, tiered sources `db/content/sources.json`, page citations `db/content/citations.json` (guide `docs/CONTENT_SOURCES.md#citations`). `npm run content -- preview|build|check|ranges|photos`; never hand-edit content rows. New animal's range: `npm run iucn -- find|import` (IUCN shapefiles in `~/data/iucn/shp`); a bird's, traced from its Red List map PNG: `npm run trace -- legend|trace|load`, or, if that map is refused, from the owner's BirdLife DataZone screenshot: `trace -- screenshot`, credited `birdlife_range`, except 115–117, credited to their Red List maps by the owner's decision: `trace -- credit` (`scripts/trace-range.ts`, core `scripts/trace/`; images and traces in `/srv/critter-ai/agent-state/data/birds/`, never committed). Practice SQL: `db/analysis/clue-match/`. The game never takes money (no ads, donations or paid version), because most of its sources allow non-commercial use only (`CONTENT_LICENSE.md`).
- Birds: in the game for North America (ids 79–85), Africa (ids 86–92), Oceania (ids 93–100), South America (ids 101–108) and Asia (ids 109–114), plus Sage Grouse 115 (North America), Kori Bustard 116 (Africa) and Great Slaty Woodpecker 117 (Asia), all with traced ranges; source rules `docs/CONTENT_SOURCES.md#birds`; candidate list per continent and each mission's outcome `docs/research/birds-candidates.md` (pool SQL beside it); bird reference data (BirdLife, AVONET, eBird) in the dev copy's `ref` schema, loaded by `scripts/bird-ref.ts` (`docs/DATABASE_ACCESS.md`), read by nothing in the app or tests.

## Docs Map
- `docs/CLUE_MATCH.md`: the game, globe, rules, content workflow, database, practice SQL.
- `docs/CONTENT_SOURCES.md`: source tiers, tag vocabulary, profile workflow, research access (IUCN, ADW, Wikipedia, Commons photos).
- `docs/DEPLOY.md`: serving the app from the VPS (`npm run deploy`, Dockerfile, `deploy/`), the `critter_app` role, backups, hardening.
- `docs/DATABASE_SCHEMA.md`: the live database's objects, readers, roles, grants and dev-copy drift; ERD `docs/schema/`; check `db/analysis/schema-check.sql`.
- `docs/DATABASE_ACCESS.md`: connection routes, tunnel troubleshooting. `docs/SHAPEFILE_BEST_PRACTICES.md`: importing IUCN ranges, `iucn` table gotchas, tracing bird ranges (`range_traced`). `docs/DRIZZLE_ORM_GUIDE.md`: Drizzle.
- `docs/research/2026-12-13-android-app.md`: how to make the game an installable full-screen app on Android (built: `public/manifest.webmanifest`, `public/icons/`; the owner's phone check is pending), with its phone check.
- `README.md`: start here.
- `CODING_STANDARDS.md`: judgement rules for review (mechanical ones are in `npm run lint` and CI).

## Code Style / Safety
- TypeScript everywhere; use `@/` path alias.
- Prefer `rg` for search. Avoid network installs (restricted). No destructive git commands unless explicitly asked.
- Keep edits minimal and commented only when non-obvious.

## Testing
- Never write unit tests after you write code.
- Highly prefer E2E tests as the sole testing mechanism. Use them to verify complex features work. At the end of E2E tests, produce a verifiable and repeatable artifact.
- If you must test a system in isolation, first write down all the ways it could fail, then write the code.
- E2E here: `npm run e2e:fresh` (headless Chrome plays globe → continent → game rounds at /explore, a chapter's rounds, reviews, final match and badges, every animal's page and the journal, the field guide under real touches, what a seed deals, the animal groups from the globe to their rounds, and guesses by drag and the category dots they fill, on its own dev server, beside any `npm run dev`; checks invariants every move; artifact `e2e-artifacts/<run>/report.json` + screenshots, same seed = same run; `E2E_PARTS` (any of `game,chapter,panel,journal,card,deals,groups,guesses,requests`) runs only those parts; CI runs all of it, split over four machines, on every PR that changes more than Markdown, against the scrubbed copy `phaser_june_dev`, so a schema change reaches that copy too), and the `playtest` skill for judgment calls (report in `docs/playtests/`). `npm test` keeps only unit tests for failures a playtest can't see (content checks, input/storage parsing, board invariants); game balance is the bot's job.
- `npm run e2e:fresh` and `npm run e2e:site` take Chrome from `CHROME_PATH` (default `/usr/bin/google-chrome`, which CI has); on the Oracle VPS set `CHROME_PATH=~/.local/bin/chrome-nosandbox` (only `deploy/check.sh` picks it unset).

## Agent skills

### Issue tracker

GitHub Issues on kc0588615/phaser-june via `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five roles: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `CONTEXT.md`; no ADRs (no `docs/adr/`). See `docs/agents/domain.md`.

### UI theme (cc)

For UI work, follow `GUI.md` and use graphical-ui, graphical-convert, or graphical-audit (`.agents/skills/`) as appropriate. All of these, plus `gui/`, are generated by graphicalui.com: the owner updates the theme by pasting an install prompt (`npx shadcn@latest add https://www.graphicalui.com/r/<revision>.json`), so treat them as vendored and keep local decisions in `src/styles/globals.css`.

Target WCAG 2.2 AA in both modes (`npm run lint` checks the theme's contrast), with one owner exception: board size beats reflow, so the evidence grid's text stays clamped (PR #44; e2e holds the gem size floors). The contrast fixes in `globals.css` (color-1, neutral-6/7, error, control-edge, small-text tracking) are local: keep them over a reinstalled snapshot. Text that must be read uses neutral-7 or stronger (neutral-6 is for disabled states); edges that must show use `control-edge`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
