---
mission: cc-android-app
project: critter-connect
branch: agent/cc-android-app
status: active
started: 2026-12-14 05:51 UTC
---

# Mission: Critter Connect as an app on an Android phone, in lasting full screen (research only: Claude, Astra and Neon each research it; Opus compares; Fable reviews)

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- mission start critter-connect /srv/critter-ai/agent-state/missions/briefs/2026-12-13-cc-android-app.md -->

### Goal

`docs/research/2026-12-13-android-app.md` tells the owner the simplest effective way to put the game at https://play.critterconnect.org on an Android phone as an app with its own icon, which opens in full screen and stays there. It answers:

1. **Which way?** Compare the realistic options, at least:
   - what exists today: the "Full screen" switch in the game menu;
   - going full screen from a tap in the normal browser tab;
   - a web app installed from the browser (a web app manifest), with each `display` mode that matters here;
   - a Trusted Web Activity (Bubblewrap or PWABuilder), installed as an APK or from Google Play;
   - a WebView wrapper such as Capacitor.

   For each: how full the screen is, how well it lasts (question 2), what the player does to install it, the files and accounts it needs, what it costs to keep up, and how a new deploy reaches players. Recommend **one**, and name the one to fall back on if it fails on a real phone.
2. **Does full screen last?** This is the owner's main reason, so it decides the ranking. For each option that's a real candidate, say what happens to the status bar and the navigation bar:
   - on a cold launch;
   - after switching apps and coming back, and after locking and unlocking;
   - after swiping in from an edge to show the bars, and after a back gesture;
   - when moving between the globe (`/`) and the game (`/explore/`);
   - after opening a link that leaves the game, and coming back.

   Answer for **Chrome on Android**, on current Android versions and no particular phone (owner, 2026-12-13). Samsung Internet and Firefox get one line each. Mark each answer as documented, seen in browser source or a bug report, reported by users, or **unknown until tried on a phone**.
3. **What does this game need?** From its code:
   - the start address, scope and app id, with the two screens and `trailingSlash: true`;
   - the icons, and which can be made from the art already in `public/`;
   - light and dark mode, for the launch screen and the bars;
   - camera cutouts and safe areas, and whether the board gains or loses height;
   - what the menu's "Full screen" switch should do inside the app, where `document.fullscreenElement` may be empty although the bars are hidden;
   - what a back gesture does in the middle of a round, and whether a player can lose progress;
   - whether the field journal and settings saved in the browser carry over to the app;
   - links that leave the game's address.
4. **What isn't needed?** Say plainly whether a service worker, offline play, an install button in the game, and a Google Play listing are needed for the goal. For each: what it would add and what it would cost (for a service worker, include the risk of players being stuck on an old version after a deploy).
5. **What exactly would change?** The recommended change file by file, small enough to hand straight to an implementation mission, with the exact manifest or config text.
6. **How does the owner check it on a phone?** At most 10 steps, about 5 minutes: install, then each case in question 2, with what a pass looks like.

Also, in one short paragraph: what the recommended change does on an iPhone, without adding any work for it.

### Why

On a phone the browser's bars take height from the board, and board size comes first in this game (AGENTS.md, PR #44). Today's "Full screen" switch works only until the browser drops out of full screen, and the player has to find it again each time. The owner wants to tap an icon and have the whole screen, every time, with as little to build and maintain as possible.

### Scope

In:
- The report, and links to it where the docs need one.
- A draft brief for the implementation, saved outside the repo as `/srv/critter-ai/agent-state/missions/cc-android-app/next-brief.md`, following `/srv/critter-ai/ops/templates/mission-brief.md`.
- A scratch copy of the recommended change, to check it in headless Chrome. Never commit it.

Out:
- Any change to the game, the website, `deploy/`, dependencies or the database. The only files the branch changes are Markdown.
- Creating accounts, signing keys or store listings, and publishing anything.
- iPhone work beyond the paragraph above.

### Definition of done

- The report answers 1–6, opens with the recommendation in at most five sentences a non-programmer can follow, and has one comparison table.
- **All three models researched it independently.** Their full answers are in `/srv/critter-ai/agent-state/missions/cc-android-app/research/` as `claude.md`, `astra.md` and `neon.md`. The report has a short section on where they agreed, where they disagreed, and how each disagreement was settled. If one was unavailable, the report says so.
- Every claim about browser or Android behavior has a link that was opened during the mission, with the page's date. Opus opens the source of every claim the recommendation depends on, whichever model found it.
- The recommended change, applied to the scratch copy and served locally, is checked in headless Chrome (`CHROME_PATH=~/.local/bin/chrome-nosandbox`). If it's a manifest, Chrome's DevTools protocol (`Page.getAppManifest`, `Page.getInstallabilityErrors`) reports no errors. Any error that only comes from running headless or on localhost is explained. The output goes to `…/cc-android-app/check/`. The report says what this can't prove: how the bars behave on a real phone.
- `git diff --name-only origin/main...HEAD` lists only `.md` files. With no code change, the E2E, typecheck and lint aren't needed.
- Fable's review of the report is in the plan under `## Report review (Fable)`, with a decision per item.
- The Summary gives the recommendation, its size (files and rough lines), what is still unknown until tried on a phone, and the path of the draft brief.

### Decision rules

- **Lasting full screen first, then simplicity.** Among options that keep full screen equally well, the one with the fewest files, accounts and upkeep wins. A more complex option has to fix a named failure in question 2 that the simpler one has.
- **Chrome on Android decides.** A weakness in another browser doesn't change the ranking.
- **Don't guess about phones.** This server has no phone and can't run an Android emulator (ARM, no `/dev/kvm`). Where sources disagree or only describe old versions, say it's unknown and put it in the phone check. Don't try to set up an emulator.
- **Sources:** specifications, Chrome, Android and Samsung documentation, browser source and bug trackers come before blog posts. Older than two years: look for something newer, and say if there isn't any.
- **The game never takes money and its content is for non-commercial use** (`CONTENT_LICENSE.md`), and its players are kids. Say what that means for any option that goes through a store.
- If a model runs out of usage: for Astra (exit 3), end with `MISSION_WAIT_ASTRA`. For Neon, retry once in the next session, then go on with two and say so. Never let one model write another's part.

### Notes

- **How the three run.** The same research prompt goes to all three: questions 1–6, the Decision rules, and the facts below. It's saved as `…/cc-android-app/research/prompt.md`. One model per step, in this order:
  1. **Claude (Opus 5.5):** the step's own session.
  2. **Astra (GPT):** from the state folder, `astra-review --task research/prompt.md <plan>` (it has web search, and a 120-minute limit).
  3. **Neon (Gemini):** `gemini-review` has no task mode, so this brief allows calling Antigravity directly, from the state folder: `timeout 3600 agy -p "$(cat research/prompt.md)" --output-format json --model gemini-4-neon-high --mode plan --dangerously-skip-permissions </dev/null`, keeping `.response`. Web search works this way (tested from the control room, 2026-12-13).
- **Keep them independent.** Until all three answers are saved, the plan's Log, Decisions and commit messages say only that an answer was saved, not what it found. The Architecture stage sets the method and the outline, and doesn't recommend an option. The prompt tells each model not to open the other answers in `research/`, or any `.env` file or database.
- **The architecture reviews are skipped for this mission.** There's no design to review, and the models' usage goes to the research instead. The planner fills `## Architecture review (Fable)`, `(Astra)` and `(Gemini)` with `Skipped: research mission, by the brief`, checks those stages off, and fills `## Code review (Astra)` with `Skipped: research mission, no code`. Fable's one review is of the finished report, by the `architecture-reviewer` subagent.
- **Keep the mission small:** about 8 to 10 sessions in all, and a report of at most about 1,500 words plus the table and the file-by-file change.
- **Facts checked on 2026-12-13** (`origin/main` at `ca5a9e5e`, live at `a3cf7efa`):
  - There is no web app manifest and no service worker, in the repo or live: `/manifest.json`, `/manifest.webmanifest` and `/sw.js` return 404.
  - The "Full screen" switch is in `GameMenu`, `src/components/animalBoard/AnimalSheets.tsx` (near line 512). It calls `document.documentElement.requestFullscreen()`, and it's the only full-screen code in the app.
  - `src/pages/_app.tsx` already sets `viewport-fit=cover` and the light and dark `theme-color` tags from `src/lib/theme.ts`.
  - `public/` holds `assets`, `branding`, `fonts` and `favicon.svg`. The layout uses `dvh` heights (`src/styles/globals.css`, near line 98).
  - Caddy passes everything on play.critterconnect.org to the Next.js app over HTTPS (`deploy/Caddyfile`). The website at critterconnect.org is a separate static site.
- **Sources seem to disagree on question 2.** In a quick search, MDN's page on `display` said `fullscreen` may leave the status bar visible, while https://bugzilla.mozilla.org/show_bug.cgi?id=1902265 describes installed apps in Chrome and Edge hiding both bars at launch, Firefox not doing so, and the back gesture bringing the bars back. Neither page was opened in full. Settle it from better evidence.
- **Release:** a Markdown-only PR has no CI checks, so it merges without them. The deploy then also ships PR #105 (unused citations deleted), which is already on `main` and needs no content build.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-14, branch = `origin/main` `ca5a9e5e` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-android-app`.

- **Not run, by the brief** (Markdown-only branch): typecheck on its own, lint, unit, E2E. No migration: no DB work in this mission. `.env.local` points at the dev copy, not live.
- **Scratch check is possible here:** `npm run build` (typecheck + `next build`) exit 0 in 35 s; `next start -p 3100` serves `/` and `/explore/` 200, `/manifest.webmanifest` 404. Log `$S/check/baseline-build.log`. `.next` deleted after.
- **Manifest probe, before any change:** `node $S/check/manifest-probe.mjs <url>...` prints Chrome's own `Page.getAppManifest`, `Page.getInstallabilityErrors`, `Page.getAppId` (Chromium 145, headless). Local `/`, local `/explore/` and live `/` all report `no-manifest`, so a later pass means something. Output `$S/check/baseline-probe.txt`. Reuse it for the scratch copy.
- **Brief's facts rechecked, all hold:** live `a3cf7efa`; `/manifest.json`, `/manifest.webmanifest`, `/sw.js` 404 live (so is `/.well-known/assetlinks.json`); the menu switch (`AnimalSheets.tsx:513-520`) is the only full-screen code; `_app.tsx:13-15` sets `viewport-fit=cover` and both `theme-color` tags; Caddy proxies all of play. to the app.
- **Deploy would ship beyond this branch:** PR #105 only (`citations.json`, `profiles.ts`, one test).
- **Code pointers for question 3** (no conclusions here): `next.config.mjs` (`trailingSlash`, redirects `/clue-match`, `/login`); saved state: `src/components/animalBoard/savedGame.ts`, `src/components/clueGame/useJournal.ts`, `useWordsLearned.ts`, `autoRuleOut.ts`, `src/game/sfx.ts`, `src/lib/theme.ts`; outside links: `FactsWithSources.tsx`, `JournalSheet.tsx`, `SpeciesPortrait.tsx` (all in `src/components/clueGame/`); heights and safe areas: `globals.css:87-105`, `AnimalGame.tsx:586`.
- **Icon art:** the brief's list of `public/` misses that `docs/brand/logo/` also has art: `app-icon-512.png` (512×512 RGBA), `master-symbol.svg`, `master-symbol-small.svg`. `sharp` is in `node_modules` (no ImageMagick or rsvg here).
- **Tools:** `astra-review` logged in, no cooldown; `agy` 1.5.30 lists `gemini-4-neon-high`. Disk 8.7 GB free.

## Architecture

## Architecture review (Fable)

## Architecture review (Astra)

## Architecture review (Gemini)

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- Baseline = what this mission depends on (scratch build, manifest probe, the brief's facts), not the code checks: the brief says a Markdown-only change doesn't need them.

## Log

- 2026-12-14 05:54 UTC · Baseline: brief's facts hold; scratch build and serve work; manifest probe written, reports `no-manifest` locally and live. Port 3100 freed, `.next` removed.

## Summary
