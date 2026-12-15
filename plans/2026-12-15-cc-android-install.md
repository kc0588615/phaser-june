---
mission: cc-android-install
project: critter-connect
branch: agent/cc-android-install
status: active
started: 2026-12-15 04:18 UTC
---

# Mission: Critter Connect installs on Android as a full-screen app

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Draft, not started. To start it: copy this to /srv/critter-ai/agent-state/missions/briefs/YYYY-MM-DD-cc-android-install.md,
     then run: mission start critter-connect <that file> -->

### Goal

On an Android phone, Chrome's menu offers to install https://play.critterconnect.org. The installed app has the blue globe icon, opens in full screen, and nothing in the game sits under the camera. In a browser tab the game looks and plays as it does today.

### Why

The browser's bars take height from the board, and today's "Full screen" switch has to be found again each time. The owner wants to tap an icon and have the whole screen, every time, with as little to keep up as possible. Research: `docs/research/2026-12-13-android-app.md`.

### Scope

In (section 6 of the report has the exact text; `/srv/critter-ai/agent-state/missions/cc-android-app/check/change.patch` is the same change):
- New: `public/manifest.webmanifest`, and `public/icons/app-192.png`, `app-512.png`, `app-maskable-512.png`.
- `src/pages/_document.tsx`: the manifest link.
- `src/pages/_app.tsx`: a key on each `theme-color` tag, so both reach the page.
- `src/components/animalBoard/AnimalGame.tsx`, `src/components/globe/GlobeScreen.tsx`, `src/components/clueGame/JournalSheet.tsx`, the How to play window in `src/components/animalBoard/AnimalSheets.tsx`, and the two `--ev-reserve` lines in `src/styles/globals.css`: room for the camera at the top and sides.
- E2E checks in `scripts/e2e.mjs` for the manifest, the head tags and the layout under a camera inset.
- One line each in `docs/CLUE_MATCH.md` and `AGENTS.md`: the links there say "not built yet".

Out:
- The fallback (asking for full screen again at a tap). It waits for the phone check. So does dropping the bottom gap in the installed app, which Google's fix makes visible (report, section 4: the owner's call).
- A service worker, offline play, an install button, a Google Play listing, an APK, iPhone work.
- Changing the menu's "Full screen" switch, or what Back does in a round.
- `deploy/`, dependencies and the database.

### Definition of done

- Typecheck, lint, `npm test`, build and `npm run e2e:fresh` pass on the final commit. The artifact is in this mission's state folder.
- Chrome's `Page.getAppManifest` and `Page.getInstallabilityErrors` report no errors on `/` and `/explore/`, locally and live after the deploy.
- With a 51 px inset at the top and 48 px at the bottom, nothing in the game, the globe, the menu, the journal or How to play sits under the top inset. The E2E covers that with the page in a tab too. With no insets, the board and the evidence rows keep their sizes at the E2E's viewports, and the gem size floors hold.
- After the deploy: `/manifest.webmanifest` and the three icons return 200, the manifest as `application/manifest+json`.
- A handoff item in `/srv/critter-ai/handoff/critter-connect.md` gives the owner the phone check: the report's section 7, copied in full (its opening paragraph and ten steps), with one line per step for the reply, plus the phone's model, Android version and Chrome version.
- The Summary says what the phone check decides: done, waiting for Google's fix, or build the fallback.

### Decision rules

- Use the report's text unless the code has moved since; then keep its meaning and say what changed.
- Board size comes first: if the padding makes the board smaller than in a tab at any size the E2E checks, fix that before release.
- The phone check doesn't block the release. For players who don't install, only two things change: the light bar colour works again, and the menu's "Full screen" switch no longer puts the top row under the camera.
- The fallback is a later mission. Start it only if the owner's check says the strip stays with Chrome's flag on.

### Notes

- Checked on a scratch copy at `origin/main` `ca5a9e5e`: builds, and 47 of 47 checks passed. Script: `/srv/critter-ai/agent-state/missions/cc-android-app/check/scratch-check.mjs`; repeat with `run.sh` beside it, which applies the patch to a fresh copy, so it stops working once the change is merged.
- `public/icons/` holds the first PNGs under `public/`. `.dockerignore`'s `*.png` covers only the repo's root, so they ship, but Docker isn't on this server: the live 200 check after the deploy is the only proof.
- A round in progress is probably lost when Android closes the app in the background: the icon opens the globe, which clears it. As with Back, a follow-up, not this change.
- The patch's icons are the finished files; the report has the command that makes them.
- `Emulation.setSafeAreaInsetsOverride` works in headless Chrome. Emulating `display-mode` doesn't.
- This server has no phone and can't run an Android emulator, so how the bars behave is the owner's check.
- The known Chrome fault (a blank strip after switching apps) is https://issues.chromium.org/issues/407420295. Look there for news of the rollout before writing the Summary.
- Tested fallback code: `check/fallback.patch`, on top of the change (typecheck and lint pass; its tap handler was tried in headless Chrome).

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-15, branch `agent/cc-android-install` = `origin/main` `5113b11f` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-android-install`, `$C` = `/srv/critter-ai/agent-state/missions/cc-android-app/check`.

- `npm install`: up to date. No migration: the mission has no DB work. `.env.local` points at live `phaser_june` (read only here).
- `npm run typecheck` exit 0; `npm run lint` exit 0; `npm test` 371 pass, 0 fail, 1 todo (tracer C9, known limit). Logs `$S/baseline-{typecheck,lint,test}.log`.
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`: 1502/1502 checks, 16 min (seed 7; Anywhere load median 2394 ms, 4981 ms at cpu x4). Artifact `$S/baseline-e2e/`, log `$S/baseline-e2e.log`.
- **Code since the report:** `git diff ca5a9e5e origin/main` touches none of the scope's code files (only one line each in `AGENTS.md` and `docs/CLUE_MATCH.md`, the "not built yet" links). `$C/change.patch` applies cleanly to HEAD (`git apply --check`).
- **Live before the change:** `version.txt` = `5113b11f` (= `origin/main`); `/manifest.webmanifest` and `/icons/app-192.png` 404; `$C/manifest-probe.mjs` on live `/` reports `no-manifest`.
- Disk 8.6 GB free.

## Architecture

**Verdict (revised):** apply `$C/change.patch` as it is, `--ev-reserve` lines included. It is minimal and correct, and it follows the codebase's own patterns. What it lacks is the E2E: the brief puts that in `scripts/e2e.mjs`, and the scratch harness must not be copied over. Add the two doc lines, the M2 colour check and CI's longer e2e limit (M3). S1 is dropped. The rest of this section explains why.

### Findings (current code, ranked)

1. **The top row sits under the camera once Chrome draws into the cutout** (bug). `viewport-fit=cover` is already set (`src/pages/_app.tsx:13`; the live HTML has it), so `env(safe-area-inset-*)` becomes non-zero as soon as Chrome lets the page reach the cutout: in the installed `fullscreen` app, and with today's menu "Full screen" switch. Today only the bottom is handled: `AnimalGame.tsx:586` pads the bottom only, `GlobeScreen.tsx:51` pads nothing, the full-height journal panel (`JournalSheet.tsx:29`) pads nothing, How to play (`AnimalSheets.tsx:821`) has only `p-m`, and `--ev-reserve` (`globals.css:97,102`) counts only the bottom inset. Fix: the patch. Each layer that reaches the top edge pads it. The bottom drawers (`Sheet`, Out of moves, field guide) stop at 85 to 92 dvh, or below `<main>`'s padded content, so they need nothing.
2. **The light `theme-color` never reaches the page** (bug). `_app.tsx:14-15` has two metas with the same `name`. next/head's `unique()` (`node_modules/next/dist/shared/lib/head.js`) keeps only the last one unless they're keyed, and the live HTML has only the dark one. Fix: the patch's `key`s. That is next/head's documented dedupe interface (`node_modules/next/dist/docs/02-pages/04-api-reference/01-components/head.md`), and a keyed `name` meta skips the name check.
3. **There's no manifest and there are no icons**, so the page can't be installed. Fix: the patch.
4. **The patch has no E2E.** The scratch harness (`$C/scratch-check.mjs`) runs beside the real one: it imports `cdp.mjs` from another worktree, runs on port 3100 against `next start`, compares with the live site, and tests the out-of-scope fallback tap. It no longer runs either: the `cc-android-app` worktree it imports from is gone (checked). The brief requires the checks in `scripts/e2e.mjs`, the suite CI runs. See M1.
5. **The manifest duplicates a constant** (DRY). `theme_color` and `background_color` are copies of `THEME_COLORS.dark` (`src/lib/theme.ts:8`), and a static JSON file can't import it. The e2e already has a rule for this: `importSrc` exists so that "checks read the app's own constants, never a copy" (`e2e.mjs:96-108`). See M2.
6. **Minor, partly pre-existing:** the lg `--ev-row` (`globals.css:112`, `100dvh - 304px`) ignores `<main>`'s vertical padding. This was already true of the bottom inset, and the patch adds the top one. On a screen at least 1024 px wide and 508 to 616 px tall that has insets, the witness-notes column loses the insets' height. It scrolls, so nothing is hidden or under the camera. `WIDE` (`AnimalGame.tsx:72`, `min-height: 508px`) is blind to insets the same way. No phone reaches `lg` on its side. **Not fixed here** (S1 dropped): a known limit for the Summary.
7. **CI's e2e job has no room left** (a failure M1 would cause). `.github/workflows/ci.yml:64` is `timeout-minutes: 15`; recent e2e jobs took 13m33s to 14m34s (checked with `gh run view`, 12 and 13 Dec). Any new block gets the job cancelled, on this PR and every later one. See M3.

**Checked and fine:**
- **Safe-area padding stays on each component, with no shared utility.** Arbitrary `env()` values on each element are the established pattern: six uses today (`Sheet.tsx:36,40`, `PlaceCard.tsx:18`, `PlaceList.tsx:20`, `AnimalSheets.tsx:556,739`, `AnimalGame.tsx:586`). Each new site pads a different set of sides: the game pads all four, the globe top and sides, the journal top and right, How to play the top only. An element that already has padding uses `max(var(--space-*), env(…))`, as `Sheet` does.
- **With zero insets (a tab), nothing changes.** `env()` resolves to 0, so every changed declaration computes as it does today. I checked this in headless Chromium 145: padding is `0px` and `--ev-reserve` is `calc(92px + 0px + 0px)`, including after clearing an override with `{}`. The existing e2e checks already run at zero insets, and they are the proof for the brief's no-insets clause: the gem floors at 8 viewports (`e2e.mjs:1008`), the ux7 board heights 390 and 299 (`:1024`), and the 375x548 and 320x720 fits. `report.layout` records the sizes, so the final run's size fields can be diffed against the baseline's.
- **The board in the app is never smaller than in a tab.** The scratch measured 407→411, 265→321, 227→227 and 349→387 sideways, but at status bars of 51, 30 and 24 px. At M1's 51/48 the layout's arithmetic gives about 348→390 at 390x844 and an exact tie (200→200) at 360x640, because the `roomy` status line's 56 px matches the address bar's 56. M1 measures it, with 0.5 px slack for the tie.
- **The manifest fits the app.** `id`, `start_url` and `scope` `/` cover `/` and `/explore/`. `trailingSlash: true` doesn't redirect paths with an extension (scratch: 200). Next's static server (`serve-static` → `send`/mime) serves `.webmanifest` as `application/manifest+json`, the same under `next dev` (the e2e) and `next start`, and Caddy only proxies. Chrome's install criteria are met: a name, 192 and 512 icons, `start_url`, `display: fullscreen`, and no service worker needed. The Chromium 145 probe shows no manifest errors and no installability errors, with appId `/`. There's no `short_name`, so the launcher label may be cut off. That isn't an installability error, and the name is the owner's call (S3).
- **Next 16 has no manifest file convention for the pages router** (`app/manifest.ts` is App Router only), so `public/` plus a `<link>` is the way. `_document` is the right place for a static tag shared by every page (`docs/02-pages/03-building-your-application/01-routing/06-custom-document.md`). The viewport meta stays in `_app`, through next/head.
- **The icons ship:** `.dockerignore`'s `*.png` only covers the repo root. The live 200 is the proof.

### Target design

- **Static files:** `public/manifest.webmanifest` and `public/icons/app-{192,512,maskable-512}.png`, exactly as in the patch.
- **Head:** `_document` gets the manifest `<link>`; `_app` gets the keyed `theme-color` metas. Both as in the patch.
- **Layout:** as in the patch. The rule from now on: a screen pads its `<main>`, and a fixed layer that reaches the top edge pads `env(safe-area-inset-top)` itself. `--ev-reserve` mirrors `<main>`'s vertical padding, and its comment says so.
- **E2E (M1, M2):** one new block in `scripts/e2e.mjs` on the main tab, after the "Anywhere" load-time block and before the closing `no console errors` and `no failed requests` checks, so its errors are caught and earlier counts and timings don't move. Check names start `app:`; results go in `report.app`; screenshots are `12-app-*.png`.
  - **Bounded (CI time):** no page load per viewport. The game half runs on the `/explore/?seed=${SEED}` page the Anywhere block leaves, after a `waitFor` that `location.pathname === '/explore/'` and the board is ready (so a change to that block fails here, not silently). The globe half runs on one `goto('/')`. Sizes change in place; Phaser refits through its ResizeObserver (`PhaserGame.tsx:13`). Overlays are checked at two sizes, the board at all four.
  - **Shape:** `try { … } catch (error) { check('app: the install and inset checks ran to the end', false, error.message) } finally { insets back to explicit zeros; setViewport(390, 844) }`, as the two-tab block does (`e2e.mjs:3419-3424`). The catch records the failure before the `finally` runs, so a failing restore can't mask it (it fails `run completed` on top). No `.catch` on any CDP call inside the `try`: if CI's Chrome lacks `Emulation.setSafeAreaInsetsOverride` (experimental), the run fails.
  - **Reuse:** `goto`, `setViewport`, `sleep`, `screenshot`, `check`, `evaluate`, `waitFor`, `page`, `importSrc`, and the existing openers `fieldJournalText()` (`:2901`; it leaves the journal open) and `howTo()` (`:933`). `howTo` closes its sheet before it returns, so it gets one optional argument, `keepOpen`, that skips the closing "Let's play" click; its three current calls don't change. The menu opens with the `button[aria-label="Menu"]` click both helpers start with.
  - **One new page-side helper,** module-level beside `headerMisfits` and passed to `evaluate` the same way: `underInsets(root, insets)` lists the visible `button, a, h1, h2, h3, p, img, canvas, td, th` inside `root` (at least 2 px, `checkVisibility` with opacity and visibility) whose box reaches above `insets.top` or past `insets.left` or `insets.right`, with 0.5 px slack. **It throws** when `root` matches nothing or holds no visible measured element, as `headerMisfits` does (`:112`). The overlay roots include `[role=dialog]`, which `useOverlayPresence` (`src/lib/motion.ts:22`) sets only while a layer is open, not while it animates out: menu `[role=dialog]:has(nav[aria-label="Go to"])`, journal `[role=dialog][aria-labelledby="journal-title"]`, How to play `[role=dialog][aria-labelledby="animal-how-title"]`; the two screens use `main`. A layer that didn't open fails its check.
  - **Board measure:** `section[aria-label="Game board"]`: `min(width, height)` (on its side the `md` grid can be bound by either axis), its bottom, and the gem pitch as the gem-floor loop reads it (`cellCenter(1, 0).x − cellCenter(0, 0).x`), so a Phaser that didn't refit shows.

  The checks:
  - a. **From Node:** the manifest returns 200 as `application/manifest+json`, with `display: fullscreen` and `id`, `start_url` and `scope` all `/`. **M2:** `theme_color` and `background_color` equal `THEME_COLORS.dark`, read through `importSrc('lib/theme.ts')`. `icons` holds exactly `/icons/app-192.png` 192x192, `/icons/app-512.png` 512x512 and `/icons/app-maskable-512.png` 512x512 with `purpose: maskable` (installability passes without the maskable one). Each returns 200 as `image/png`; in the page, its decoded size matches `sizes`, and the maskable one has no transparent pixels.
  - b. **On `/explore/?seed=…` and on `/`:** `Page.getAppManifest` returns url `${BASE}/manifest.webmanifest` and `errors: []`, and `Page.getInstallabilityErrors` returns `[]`. In the DOM: one manifest link, two `theme-color` metas matching `THEME_COLORS.light` and `.dark` with their media queries, and a viewport that includes `viewport-fit=cover`. On `/` this runs only after the globe wait below.
  - c. **Under insets.** Sizes: 411x914, 390x844 and 360x640 with 51 px top and 48 px bottom; on its side 914x411 with top 24, left 51, right 48, bottom 0 (was S2; the scope pads the sides). Each change: set the insets, then `setViewport`, then `sleep(800)`, as the gem-floor loop waits for Phaser. Per size, on the game:
    1. **Tab:** zero insets at w × (h − 51 − 56 − 48), on its side (914 − 48) × (411 − 24 − 56); measure the board.
    2. **App:** the insets at w × h. `underInsets('main')` is empty; the board's bottom ≤ h − bottom inset + 0.5; the board and the gem pitch are each ≥ the tab's − 0.5 (360x640 is an exact tie).
    3. **Overlays,** at 411x914 and 360x640: the menu (click, `sleep(500)`, past the 280 ms drawer motion), the journal (`fieldJournalText()`, then "Close journal"), How to play (`howTo(true)`, open More tips, `sleep(300)`, then "Let's play"). Each `underInsets` is empty. On its side, the journal only: its `pr` is the only overlay padding a side.

    **Globe:** `goto('/')`, then `waitFor` `location.pathname === '/'`, at least one continent button (`ul button`) and a `canvas`: `goto` can return on the old document (`e2e.mjs:3438-3440`) and the globe renders after hydration. Then (b) for `/`, then at the four app sizes `underInsets('main')` is empty.

    **Screenshots** at 411x914 with insets: the game, the journal, How to play, the globe.

    This is "the page in a tab" in the brief's sense: headless Chrome can't emulate `display-mode`, so insets on an ordinary page stand in for both the installed app and the tab's Full screen switch.
  - d. **No new zero-inset checks:** the existing ones already cover that.
  - **Not ported:** the live comparison (the e2e runs locally), the saved-data checks (unchanged behaviour), the fallback tap (out of scope) and `prefers-color-scheme` emulation (that tests the browser, not our tags).
- **CI (M3):** `.github/workflows/ci.yml` e2e job `timeout-minutes: 15` → `20`.
- **Docs:** replace "not built yet" in `AGENTS.md:66` and `docs/CLUE_MATCH.md:17` with: built, phone check pending. The `CLUE_MATCH.md` line also names `public/manifest.webmanifest` and the rule that layers reaching the top edge pad the top inset.
- **Known limits, for the Summary:** finding 6 (lg `--ev-row` and `WIDE` ignore insets; desktop-sized screens only, the column scrolls). The journal's list (`JournalSheet.tsx:43`) and How to play (`AnimalSheets.tsx:821`) pad `p-m` at the bottom, not the bottom inset, so with the bars hidden their last 48 px sit in the strip `<main>` leaves for the home bar; it goes with the owner's later call on the bottom gap. Follow-up idea: a live manifest and icon check in `deploy/check.sh` (`deploy/` is Out here).
- **For the planner (Verification):**
  - **Zero-inset proof:** the final run's `report.layout` size fields equal the baseline's (`$S/baseline-e2e/report.json`): `phone`, `small`, `sizes`, `order`, `narrow.rows`, `narrow.board`. Not the whole object: `narrow.initials` holds live animal names.
  - **Time:** record the block's seconds and the run's total against the baseline's 16 min.
  - **CI:** read the PR's `e2e` job before the release: it is the first time Google Chrome answers the inset override and `Page.getInstallabilityErrors`. Fix an `app:` failure that is ours; record any, with the run link, in the PR, Summary and Release record.
  - **Live:** run `node $C/manifest-probe.mjs` on live `/` and `/explore/` (no repo script needed), and check `/manifest.webmanifest` and the three icons with `curl -sI` for status and content type.

**Items:**
- **M1:** the E2E block above, in `scripts/e2e.mjs`, not the scratch harness and not a new script. Includes the sideways case.
- **M2:** the e2e checks the manifest's colours against `THEME_COLORS.dark` (the DRY guard for a copy the code can't remove).
- **M3:** CI's e2e limit 15 → 20 minutes (finding 7; under Decisions).
- **S1:** dropped. The patch's two `--ev-reserve` lines go in as they are; finding 6 is a known limit.
- **S2:** folded into M1 (c).
- **S3:** in the handoff, step 1's reply line also asks for the label shown under the icon. A `short_name` waits for the owner.

### Rejected alternatives

- **A shared Tailwind `@utility` for safe-area padding, or one shared class:** it would be a second way to do what six call sites already do, and each site pads different sides.
- **Padding `<body>` or `#__next` once:** fixed `inset-0` layers ignore it, the `h-dvh` mains would overflow, and it means more churn.
- **`src/app/manifest.ts` importing `THEME_COLORS`:** it brings the App Router into a pages-only app for one colour. M2 guards the copy instead.
- **An API route or build step that generates the manifest:** a dynamic route or an extra step for what is a static file.
- **Moving the `theme-color` metas to `_document`:** it works, but it splits the head tags across two files, and `key` is the documented interface.
- **Keeping the scratch harness or adding a separate e2e script:** that's a parallel harness, and CI runs `e2e.mjs`.
- **Emulating `display-mode: fullscreen`:** headless Chrome can't do it. The inset emulation covers the layout.
- **S1's `--safe-y` (also into the lg `--ev-row`):** rewrites the patch's tested lines plus one outside the scope, nothing checks `lg` with insets, and `WIDE` would stay blind anyway.
- **A page load per viewport, or the scratch's `press` helper:** loads cost CI time it doesn't have; the suite already has openers.
- **A live manifest check in `deploy/check.sh` now:** `deploy/` is Out.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

The patch is right and the findings are real (checked against the code, below). The changes are all in the E2E design and S1.

MUST-FIX:
1. **CI's e2e job has no room for the new block.** `.github/workflows/ci.yml:64` is `timeout-minutes: 15`. The last six runs (12 and 13 Dec, `gh run view`): the `e2e:fresh` step took 12m05s to 13m23s, the whole job 13m33s to 14m35s. M1 plus S2 add loads, a dozen resizes at `sleep(800)` and three overlays per size, so the job gets cancelled on this PR and on every later one. The release rules treat `e2e` as advice, so it would merge with CI red from then on. Fix: raise the timeout to 20 in this PR (record it under Decisions: the file is in neither the brief's In nor Out list; `gh` here has the `workflow` scope). And bound the block: no page load per viewport. Run (b) and the game half of (c) on one `/explore/?seed=` load (the Anywhere block already leaves one), the globe half on one `goto('/')`, resizing in place; the scratch did that (`game.size`), and Phaser refits through its ResizeObserver (`src/components/clueGame/PhaserGame.tsx:13`). The planner puts the measured extra seconds in Verification.
2. **`underInsets` can pass on nothing.** The scratch's `hidden` (`$C/scratch-check.mjs:60`) returns `[]` when `root` matches no element. The e2e's own openers click with `?.` and fixed waits (`scripts/e2e.mjs:935-937`, `:2902-2904`), so a menu, journal or How to play that didn't open reads as "nothing under the inset". Fix: `underInsets` throws when `root` has no visible measured element, as `headerMisfits` does (`scripts/e2e.mjs:112`), so each overlay check proves its layer was open.
3. **Drop S1.** The brief's rule is "use the report's text unless the code has moved", and Baseline says it hasn't. S1 rewrites both tested `--ev-reserve` lines and adds `globals.css:112`, which is outside the scope's "two `--ev-reserve` lines". No check in (c) runs at `lg` with insets, so it would ship untested. It also only half-fixes finding 6: `WIDE` (`src/components/animalBoard/AnimalGame.tsx:72`, `min-height: 508px`) is blind to insets in the same way. The case needs a screen at least 1024 CSS px wide and 508 to 616 tall with insets; phones on their side are narrower. Fix: apply the patch's two lines as they are, and name finding 6 in the Summary as a known limit.

MISSED:
- The CI time limit (MUST-FIX 1) and the empty-root pass (MUST-FIX 2).
- The board figures in "Checked and fine" (407→411, 265→321, 227→227) are the scratch's, at status bars of 51, 30 and 24 px (`$C/scratch-check.mjs:13-15`). (c) uses 51/48 at 390x844 and 360x640, which nobody measured. By the layout's arithmetic (grid 285 px at 34 px rows, status line 56) they give about 348→390 and 200→200: still never smaller, but an exact tie at 360x640.
- `$C/scratch-check.mjs:5` imports `cdp.mjs` from the worktree `cc-android-app`, which is gone, so the brief's `run.sh` repeat no longer runs. The e2e block is the only repeatable proof, which is one more reason for M1.
- The journal's list (`JournalSheet.tsx:43`, `p-m`) and How to play (`AnimalSheets.tsx:821`, `p-m`) still ignore the bottom inset, so with 51/48 their last 48 px sit where `<main>` leaves a gap. It is outside the definition of done (top only) and nothing covers that strip while the bars are hidden. Put it in the Summary beside the owner's later call on the bottom gap.

SHOULD-CONSIDER:
1. Make S2 part of M1. Without it the `pl`/`pr` classes on both `<main>`s and the journal's `pr` are lines no check reads.
2. Compare "board in the app ≥ in a tab" with 0.5 px of slack, as ux7 does (`e2e.mjs:1055`): 360x640 is a tie.
3. Check the menu, journal and How to play at two sizes (411x914 and 360x640), the board at all three, and open them with the existing `howTo()` (`e2e.mjs:933`) and `fieldJournalText()` (`:2901`) rather than new press helpers. That saves time against MUST-FIX 1.
4. In Verification, diff the size fields of `report.layout` (`phone`, `small`, `sizes`, `order`, `narrow.rows` and `.board`), not the whole object: `narrow.initials` holds animal names from the live database, which can change between the two runs.
5. CI's Chrome can't be checked from here. `Emulation.setSafeAreaInsetsOverride` is in this server's Chromium 145, and the runner ships current stable. Fail loud is right; read the PR's `e2e` job before the release, because it is the first time Google Chrome answers the inset override and `Page.getInstallabilityErrors`.

Checked and found fine:
- **Patch:** `git apply --check` passes on HEAD; every hunk matches the lines the plan cites (`AnimalGame.tsx:586`, `GlobeScreen.tsx:51`, `JournalSheet.tsx:29`, `AnimalSheets.tsx:821`, `globals.css:97,102`, `_app.tsx:14-15`, `_document.tsx:8`). `p-m` with `pt-[max(…)]` follows `AnimalSheets.tsx:556`.
- **next/head (16.4.6):** `unique()` skips the name dedupe for a keyed `name` meta. The live HTML today has only the dark `theme-color`.
- **Other layers:** `Sheet` stops at 85dvh and Out of moves at 92dvh (clear of a 51 px inset from 638 px tall); the field guide and round-end card hang from the board or status line (`AnimalGame.tsx:320-333`), inside the padded `<main>`. The globe's panel already pads its own bottom.
- **E2E fit:** `goto`, `setViewport`, `screenshot`, `loadBoard` and `importSrc` are in `main()`'s scope at the insertion point; a block after `e2e.mjs:3466` moves no earlier check, count or the Anywhere timing. The only reader of `requests` (`:3316-3321`) filters to `/api/`, so manifest and icon fetches don't touch it. `lib/theme.ts` bundles for Node (M2).
- **Serving:** Next's `send` maps `.webmanifest` to `application/manifest+json`, and dev and `next start` share `serveStatic`. `Dockerfile:31` copies `public/`; `.dockerignore`'s `*.png` is root only; Caddy proxies the whole play. host.
- **Insets on a loaded page:** the scratch changed them in place and across a navigation, and `env()` followed.
- **Docs:** `AGENTS.md:66` and `docs/CLUE_MATCH.md:17` are the right lines.
- No effect on data, access control or security: static files, no service worker, no database.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. M1 can falsely pass when an overlay fails to open. Require each expected layer to be visible and contain measurable elements before accepting an empty inset-violation result. Otherwise verification violates AGENTS.md’s fail-loud rule.

SHOULD-CONSIDER:
1. Drop S1. It expands desktop layout scope without addressing the corresponding `WIDE` breakpoint or testing desktop insets.
2. Include S2 in M1 and cover the journal’s right inset in landscape.
3. Increase CI’s 15-minute timeout to accommodate the expanded E2E suite.
4. Compare baseline layout dimensions independently of changing animal data.
5. Verify actual gem dimensions alongside board bounds to catch Phaser resizing regressions.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Stale-document and unloaded-globe race when M1 navigates to `/`.** Architecture reuses `goto` for the `/` manifest/installability and globe inset checks ([plans/2026-12-15-cc-android-install.md:117-121](file:///srv/critter-ai/worktrees/cc-android-install/plans/2026-12-15-cc-android-install.md#L117-L121)), but `goto` only waits for `document.readyState === 'complete'` ([scripts/e2e.mjs:396-399](file:///srv/critter-ai/worktrees/cc-android-install/scripts/e2e.mjs#L396-L399)). As [scripts/e2e.mjs:3440](file:///srv/critter-ai/worktrees/cc-android-install/scripts/e2e.mjs#L3440) documents, `Page.navigate` resolves before the previous document unloads, and `GlobeScreen` hydrates `/api/places/` and MapLibre asynchronously ([src/components/globe/GlobeScreen.tsx:28-37](file:///srv/critter-ai/worktrees/cc-android-install/src/components/globe/GlobeScreen.tsx#L28-L37), [src/components/globe/GlobeScreen.tsx:70](file:///srv/critter-ai/worktrees/cc-android-install/src/components/globe/GlobeScreen.tsx#L70)). Navigating from `/explore/?seed=…` to `/` with bare `goto` can check `/explore/` twice or inspect the `"Loading places…"` placeholder instead of the rendered globe, violating the brief's `/` and globe DoD ([plans/2026-12-15-cc-android-install.md:46-47](file:///srv/critter-ai/worktrees/cc-android-install/plans/2026-12-15-cc-android-install.md#L46-L47)) and `AGENTS.md` fail-loud. Fix: require an explicit route/sentinel check (`location.pathname === '/'`) plus rendered continent buttons and globe canvas (as in [scripts/e2e.mjs:3433](file:///srv/critter-ai/worktrees/cc-android-install/scripts/e2e.mjs#L3433)) before running M1(b)–(c) on `/`.

SHOULD-CONSIDER:
1. **Assert the required icon set in M1(a)** ([plans/2026-12-15-cc-android-install.md:118](file:///srv/critter-ai/worktrees/cc-android-install/plans/2026-12-15-cc-android-install.md#L118)): explicitly require 192×192, 512×512, and a `purpose: "maskable"` entry in `manifest.icons`; `Page.getInstallabilityErrors` passes even if the maskable icon is dropped.
2. **Measure board size as `Math.min(width, height)` in M1(c)** ([plans/2026-12-15-cc-android-install.md:117](file:///srv/critter-ai/worktrees/cc-android-install/plans/2026-12-15-cc-android-install.md#L117)): `ux7` ([scripts/e2e.mjs:1034-1055](file:///srv/critter-ai/worktrees/cc-android-install/scripts/e2e.mjs#L1034-L1055)) reads only `height` because it is portrait-only; landscape's two-column `md:` grid ([src/components/animalBoard/AnimalGame.tsx:586](file:///srv/critter-ai/worktrees/cc-android-install/src/components/animalBoard/AnimalGame.tsx#L586)) can be constrained by either axis.
3. **Keep `finally` cleanup from masking `try` failures in M1** ([plans/2026-12-15-cc-android-install.md:117](file:///srv/critter-ai/worktrees/cc-android-install/plans/2026-12-15-cc-android-install.md#L117), [plans/2026-12-15-cc-android-install.md:129](file:///srv/critter-ai/worktrees/cc-android-install/plans/2026-12-15-cc-android-install.md#L129)): fail loud on CDP calls inside `try`, but guard or gate the `finally` inset/viewport restore so cleanup doesn't overwrite an earlier error from `try`.
4. **Add live manifest/icon assertions to `deploy/check.sh` in a follow-up** ([deploy/check.sh:90-92](file:///srv/critter-ai/worktrees/cc-android-install/deploy/check.sh#L90-L92)): `deploy/` is out of scope here, but post-deploy verification currently relies on an out-of-repo script (`manifest-probe.mjs`), leaving future deploys unguarded against Docker/Caddy regressions.

## Revision notes

MUST-FIX, all adopted:
- **Fable 1 (CI time):** M3 raises the limit to 20; the block reuses the Anywhere page, makes one `goto('/')`, resizes in place and checks overlays at two sizes.
- **Fable 2 / Astra 1 (empty pass):** `underInsets` throws on a missing root or nothing visible; overlay roots require `[role=dialog]`, which a closed or closing layer lacks.
- **Fable 3 (S1):** dropped; the patch's two lines as they are; finding 6 is a Summary known limit.
- **Gemini 1 (`/` race):** wait for pathname `/`, continent buttons and a canvas before (b) and (c) on `/`.

SHOULD-CONSIDER:
- Fable 1 / Astra 2 (S2 into M1, journal on its side): adopted, cheap, and they read the `pl`/`pr` lines nothing else checks.
- Fable 2 (0.5 px slack): adopted; 360x640 is a tie.
- Fable 3 (two overlay sizes, reuse `howTo()`/`fieldJournalText()`): adopted; `howTo` gains `keepOpen` because it closes its sheet.
- Fable 4 / Astra 4 (diff only size fields): adopted.
- Fable 5 (read CI's e2e job): adopted, in Verification.
- Fable MISSED: board figures corrected; the scratch no longer runs (finding 4); the bottom inset in the journal list and How to play goes to the Summary.
- Astra 1 / 3: same as Fable 3 / 1.
- Astra 5 (gem size): adopted, the gem pitch app ≥ tab, read as the gem-floor loop does.
- Gemini 1 (icon set): adopted, exactly the three entries.
- Gemini 2 (`min(w, h)`): adopted.
- Gemini 3 (`finally` masking): adopted; the catch records the failure as a check before the `finally`.
- Gemini 4 (`deploy/check.sh`): rejected, `deploy/` is Out; named as a follow-up in the Summary.

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- 2026-12-15 (revision): raise CI's e2e `timeout-minutes` 15 → 20 in this PR, though `.github/workflows/ci.yml` is in neither the brief's In nor Out list. The brief requires the e2e checks and CI runs them; recent e2e jobs already took up to 14m34s, so the new block would get the job cancelled on every PR. The push token has the `workflow` scope (checked).
- 2026-12-15 (revision): drop S1. The brief says to use the report's text unless the code has moved, and it hasn't. S1 touched a line outside the scope, untested at `lg`, and only half-fixed finding 6 (`WIDE`). The patch's two `--ev-reserve` lines go in as they are; finding 6 is a known limit in the Summary.

## Log

- 2026-12-15 04:40 UTC: Baseline. Typecheck, lint, unit (371/0) and E2E (1502/1502) pass on `5113b11f`; the report's patch still applies.
- 2026-12-15 04:47 UTC: Architecture. Architect: apply `$C/change.patch` as is; M1 e2e block in `scripts/e2e.mjs`, M2 manifest colours vs `THEME_COLORS.dark`; S1 `--safe-y`, S2 sideways case, S3 icon label in phone check. Plan only, no code.
- 2026-12-15 04:55 UTC: Fable review. APPROVE WITH CHANGES, 3 MUST-FIX: CI e2e timeout 15→20 + bound the block; `underInsets` must throw on no element; drop S1. Plan only.
- 2026-12-15 04:57 UTC: Astra review. APPROVE_WITH_CHANGES, 1 MUST-FIX: M1 must require each layer visible with measurable elements before accepting no violations (overlaps Fable's `underInsets` throw). SHOULD: drop S1, fold S2 into M1, CI timeout, data-independent baseline, gem dims. Plan only.
- 2026-12-15 05:04 UTC: Gemini review. APPROVE_WITH_CHANGES, 1 MUST-FIX: M1 on `/` must wait for pathname `/` + continent buttons + globe canvas before manifest/inset checks (goto race). SHOULD: assert 192/512/maskable icons, board min(w,h), finally must not mask try errors, live manifest check in deploy/check.sh later. Plan only.
- 2026-12-15 05:11 UTC: Revision. Architect resolved all 4 MUST-FIX (M3 CI timeout 15→20, `underInsets` throws + `[role=dialog]` roots, S1 dropped, `/` waits for pathname/continents/canvas); SHOULD items adopted except `deploy/check.sh` (Out). Plan only.

## Summary
