---
mission: cc-android-install
project: critter-connect
branch: agent/cc-android-install
status: done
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
- [x] Steps: `planner` writes Steps and Verification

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

From the final architecture (`## Architecture` as revised; where it and `## Revision notes` differ, the notes win). `$S`, `$C` as in Baseline; (Q), (B), (E), (A), (S), (K), (L), (CI) are under Verification. Every step ends with (Q) exit 0, a Log line, and one commit of code and plan, pushed. E2E first: S1 writes the checks and runs them on today's code, S2 applies the change they check.

- [x] S1 · E2E first: the `app:` block (M1, M2) and CI's limit (M3). Files: `scripts/e2e.mjs`, `.github/workflows/ci.yml`. No app code.
  - **`underInsets(root, insets)`**, module-level beside `headerMisfits` (`:111`), passed to `evaluate` the same way. It lists the visible `button, a, h1, h2, h3, p, img, canvas, td, th` inside `document.querySelector(root)` (at least 2 px, `checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })`) whose box reaches above `insets.top`, left of `insets.left` or right of `innerWidth − insets.right`, with 0.5 px slack, as `{ tag, text, rect }`. **Throws** when `root` matches nothing or holds no visible measured element.
  - **`howTo(keepOpen = false)`** (`:933`): `keepOpen` skips the closing "Let's play" click and its wait. Its three calls don't change.
  - **The block**: one `{ … }` after the Anywhere block (ends `:3465`), before `no console errors`. Shape, reuse, roots, sizes and checks (a) to (c) exactly as Target design › E2E. Get these right:
    - Insets: `page('Emulation.setSafeAreaInsetsOverride', { insets: { top, left, bottom, right, topMax: top, leftMax: left, bottomMax: bottom, rightMax: right } })` (the shape from `$C/scratch-check.mjs:41`). Each change: insets, `setViewport`, `sleep(800)`. No `.catch` on a CDP call inside the `try`.
    - `try { … } catch (error) { check('app: the install and inset checks ran to the end', false, error.message) } finally { zero insets; setViewport(390, 844) }`. The catch records before the `finally` runs.
    - (a) from Node: a missing manifest or icon fails its own checks and the block goes on (read a body only when `res.ok`), so on today's code the block still reaches (c). Colours (M2) through `importSrc('lib/theme.ts')`; a null import fails the check.
    - Game, first the `waitFor`: `location.pathname === '/explore/'` and the board is ready.
    - Board measure: `min(width, height)` of `section[aria-label="Game board"]`, its bottom, and the gem pitch `__cc.cellCenter(1, 0).x − __cc.cellCenter(0, 0).x`. App ≥ tab, each with 0.5 px slack.
    - The tab and app measures also read `<main>`'s computed `padding-top` (`0px` in the tab, the top inset in the app), inside the same check. That proves the override took both ways: a leftover inset would shrink the tab board, and "app ≥ tab" would then pass on nothing.
    - Overlay roots (`[role=dialog]`, so a layer that didn't open throws): menu `[role=dialog]:has(nav[aria-label="Go to"])`, journal `[role=dialog][aria-labelledby="journal-title"]`, How to play `[role=dialog][aria-labelledby="animal-how-title"]`. Check them at 411x914 and 360x640. On its side (914x411), check the journal only.
    - `/`: ``goto(`${BASE}/`)``, then `waitFor` pathname `/`, a `ul button` and a `canvas`. Then run (b) for `/`, then `underInsets('main')` at the four app sizes.
    - `report.app` holds each size's measures and `seconds` (the block's wall time). Print `app block: N s`. Screenshots at 411x914 with insets: `12-app-game.png`, `12-app-journal.png`, `12-app-howto.png`, `12-app-globe.png`.
  - **M3:** in `.github/workflows/ci.yml`, change the e2e job's `timeout-minutes: 15` to `20` (Decisions, 2026-12-15).
  - **Verify (fail-first, on today's app code):** run (Q), then (E), saved with (A) as `e2e-latest`, then (S) and (K). It must show:
    - no check outside `app:` fails, and (K) lists nothing. The block moves no earlier check.
    - `app: … ran to the end` passes: the block reaches the globe half on today's code.
    - **Fail today:** every manifest and icon check (404); `getAppManifest`, installability and the manifest link on both pages; the two `theme-color` metas (only the dark one reaches the page); the app's `padding-top`; `underInsets` on the game and globe `main`s, the journal (both sizes and on its side) and How to play.
    - **Pass today (guards):** `viewport-fit=cover`; the menu (a `Sheet`, at most 85dvh); the board's bottom; app ≥ tab (no top padding yet).
    - If any `app:` result differs from this list, find out why before S2. A harness bug gets fixed here. A real layout fact goes under Decisions.
    - The block takes at most 90 s. If it's over, cut waits before S2. Log the block's seconds and the run's minutes.

- [x] S2 · Apply the change: `git apply --check "$C/change.patch" && git apply "$C/change.patch"` (report §6). Files: `public/manifest.webmanifest`, `public/icons/app-{192,512,maskable-512}.png`, `src/pages/_document.tsx`, `src/pages/_app.tsx`, `src/components/animalBoard/AnimalGame.tsx`, `src/components/globe/GlobeScreen.tsx`, `src/components/clueGame/JournalSheet.tsx`, `src/components/animalBoard/AnimalSheets.tsx`, `src/styles/globals.css`. Nothing beyond the patch: `git diff --stat` shows 4 new files and 7 changed.
  - **Verify:** run (Q), then (B) (it must show what Verification lists), then (E) saved as `e2e-latest` (replacing S1's), then (S), (K) and (L). It must show 0 failed checks, every `app:` check passing, and layout sizes equal to the baseline's. Log the block's seconds and the total.
  - An `app:` failure here belongs to the patch. Fix it in the scope's files and keep the report's meaning (decision rule), with the change recorded under Decisions.

- [x] S3 · Docs and the owner's phone check. Files: `AGENTS.md:66`, `docs/CLUE_MATCH.md:17`, and `/srv/critter-ai/handoff/critter-connect.md` (outside git).
  - `AGENTS.md:66`: replace "(not built yet)" with "(built: `public/manifest.webmanifest`, `public/icons/`; the owner's phone check is pending)".
  - `docs/CLUE_MATCH.md:17`: one line. Chrome's menu installs the game as an app that opens in full screen (`public/manifest.webmanifest`, icons in `public/icons/`), and the phone check is pending. Also the rule: a screen pads its `<main>` by the safe-area insets, and a fixed layer that reaches the top edge pads `env(safe-area-inset-top)` itself. Keep the research link.
  - **Handoff H46.** H45 is the highest number today; re-check with `grep -o '^### H[0-9]*'` and take the next free one. It goes under `## Open`, in `~/AGENTS.md`'s format:
    - Title: `Phone check: install Critter Connect as an Android app` (no values).
    - `Status: waiting on you` · `From: cc-android-install · <date>` · `Blocks: the call on the fallback and on the bottom gap (later missions); nothing in this mission waits`.
    - **Why:** the game now installs from Chrome's menu and opens in full screen, and only a phone can show whether full screen lasts. The answers decide: done, waiting for Google's fix (https://issues.chromium.org/issues/407420295), or build the fallback.
    - **Steps:** start with one line: "Start once https://play.critterconnect.org/manifest.webmanifest opens as text, not a 404 page; until then the change isn't live." Then copy section 7 of `docs/research/2026-12-13-android-app.md` in full: its opening paragraph and steps 1 to 10, word for word, with the citations [41] and [43] replaced by their links from section 10. Leave out the iPhone paragraph.
    - **Your reply**, one line each: `Phone model:`, `Android version (Settings, About phone):`, `Chrome version (Chrome, ⋮, Settings, About Chrome):`, `Step 1 (pass/fail, and the label under the icon):`, `Step 2:`, `Step 3 (pass/fail; any blank band under the board; three buttons or gestures):`, `Step 4:` through `Step 9:`, `Step 10 (only after a strip: did Full screen clear it, what did Back do; with the flag on: strip gone? board smaller?):`, `Steps where a strip appeared:`.
  - **Verify:** run (Q). `git diff --stat` shows only the two Markdown lines; it's Markdown, so no E2E. The item has the exact `Status:` line, ten numbered steps, 14 reply lines and no value in its title.

- [x] S4 · Pre-PR Verification: push, open the PR, read CI (the part of Verification only GitHub can run; rule 7 runs the rest after the code review).
  - `git fetch origin --prune`, push, then `gh pr create --base main --head agent/cc-android-install`. Title: `cc-android-install: Android install as a full-screen app`. The body says what changed, gives the plan path and says the mission merges and deploys it at its end, and ends with the attribution line. Don't rebase here; the release does.
  - Run (CI). It must show: `check` passes; `e2e` passes within 20 minutes; every `app:` check in its report passes. Log the job's minutes, the block's seconds and the run link.
  - A failing `e2e` timing step that isn't `app:` is advice (release rule): `gh run rerun <id> --failed` once, then record it. An `app:` failure that is ours, or a job over 20 minutes, gets a fix step (S4a, …) added after this one, to do next; its push re-runs CI, and that step reads (CI) again.

## Verification

E2E first: S1's run proves the `app:` checks fail where the change is missing, and S2 makes them pass. No unit tests are written or changed, and there is no Failure modes section: nothing is tested in isolation. Rule 7 runs this whole list on the final commit, after the code review. The release runs (Live).

From the repo root, `/srv/critter-ai/worktrees/cc-android-install`, with `S=/srv/critter-ai/agent-state/missions/cc-android-install` and `C=/srv/critter-ai/agent-state/missions/cc-android-app/check`. Run one heavy job at a time: (B), (E) and the probes.

- **(Q)** `npm run typecheck`, `npm run lint`, `npm test`. All exit 0; the tests show 371 pass, 0 fail, 1 todo, as in Baseline.
- **(B) Build and the local probe.** Port 3100 is kept for E2E, so never run this beside (E).
  ```
  ss -ltn | grep -q ':3100 ' && echo 'port 3100 busy'
  npm run build > /tmp/cc-android-build.log 2>&1; echo "build exit $?"
  (setsid npx next start -p 3100 > /tmp/cc-android-serve.log 2>&1 &)
  timeout 60 bash -c 'until curl -sfo /dev/null http://localhost:3100/; do sleep 1; done'
  node "$C/manifest-probe.mjs" http://localhost:3100/ http://localhost:3100/explore/ > "$S/probe-local.txt"; cat "$S/probe-local.txt"
  curl -s http://localhost:3100/ | grep -o '<link rel="manifest"[^>]*>\|<meta[^>]*theme-color[^>]*>'
  fuser -sk 3100/tcp
  ```
  It must show, on `/` and `/explore/`: `manifest.url` `http://localhost:3100/manifest.webmanifest`, `manifest.errors` `[]`, `installabilityErrors` `[]`, and `appId.appId` `http://localhost:3100/`. The HTML has 1 manifest link and 2 `theme-color` metas, one with a light media query and one with a dark one.
- **(E) E2E.** Use a Bash timeout of 1 800 000 ms. The DB comes from `.env.local`, as in Baseline, read only.
  ```
  CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh > /tmp/cc-android-e2e.log 2>&1; echo "exit $?"; tail -12 /tmp/cc-android-e2e.log
  ```
  Exit 1 with no "checks passed" line means the server failed: `tail .next-e2e/server.log`. To repeat a run, use the same command; the default seed is 7.
- **(A) Save the artifact** as `name`. Steps use `e2e-latest`; rule 7 uses `final-e2e` and then deletes `e2e-latest`. Disk rule: at most two folders in `$S` at a time, `baseline-e2e` (kept for (K) and (L)) plus one more. Never delete `baseline-e2e` or `final-e2e`.
  ```
  name=e2e-latest; run=$(ls -1d e2e-artifacts/*/ | tail -1)
  rm -rf "$S/$name" && mkdir -p "$S/$name" && cp -r "$run". "$S/$name/" && cp /tmp/cc-android-e2e.log "$S/$name/run.log"
  ls -1d e2e-artifacts/*/ | xargs -r rm -rf
  ```
- **(S) Counts, failures and time:**
  ```
  node -e 'const r=require(process.argv[1]);const f=r.checks.filter(c=>!c.ok),a=r.checks.filter(c=>c.name.startsWith("app:"));console.log(`${r.checks.length} checks, ${f.length} failed; app: ${a.length}, ${a.filter(c=>!c.ok).length} failed; block ${r.app?.seconds} s; run ${((new Date(r.finishedAt)-new Date(r.startedAt))/60000).toFixed(1)} min`);for(const c of f)console.log("  FAIL "+c.name.slice(0,140))' "$S/$name/report.json"
  ```
- **(K) Baseline check kinds a run lacks.** It must print `[]`. Compare kinds, not counts: per-round and live-data checks can change in number.
  ```
  node -e 'const k=n=>n.replace(/\d+/g,"N");const [a,b]=process.argv.slice(1).map(f=>new Set(require(f).checks.map(c=>k(c.name))));console.log([...a].filter(x=>!b.has(x)))' "$S/baseline-e2e/report.json" "$S/$name/report.json"
  ```
- **(L) Zero-inset proof.** `report.layout`'s size fields must equal the baseline's. Leave out `narrow.initials`: it holds live animal names.
  ```
  node -e 'const p=f=>{const l=require(f).layout;return JSON.stringify({phone:l.phone,small:l.small,sizes:l.sizes,order:l.order,rows:l.narrow.rows,board:l.narrow.board})};const [a,b]=process.argv.slice(1).map(p);console.log(a===b?"layout sizes: same":`layout sizes DIFFER\nbase ${a}\nrun  ${b}`);process.exit(a===b?0:1)' "$S/baseline-e2e/report.json" "$S/$name/report.json"
  ```
- **(CI) The PR's jobs.** This is the first time Google Chrome answers the inset override and `Page.getInstallabilityErrors`.
  ```
  n=$(gh pr view agent/cc-android-install --json number -q .number)
  gh pr checks "$n" --watch   # "no checks reported": wait 30 s and run it again, up to 5 times
  id=$(gh run list --branch agent/cc-android-install --workflow CI -L 1 --json databaseId -q '.[0].databaseId')
  gh run view "$id" --json jobs -q '.jobs[] | "\(.name) \(.conclusion) \(.startedAt) \(.completedAt)"'
  rm -rf /tmp/cc-android-ci && gh run download "$id" -n e2e -D /tmp/cc-android-ci
  # run (S)'s node script on /tmp/cc-android-ci/e2e-artifacts/*/report.json
  rm -rf /tmp/cc-android-ci
  ```
  It must show: `check` succeeds; `e2e` succeeds in under 20 minutes; 0 failed `app:` checks. Record the run link, the job's minutes and the block's seconds in the Log, and any failure in the PR, the Summary and `## Release`.
- **(Live) Release smoke**, after `deploy critter-connect`. Record it under `## Release`.
  ```
  P=https://play.critterconnect.org
  curl -s $P/version.txt
  for u in /manifest.webmanifest /icons/app-192.png /icons/app-512.png /icons/app-maskable-512.png; do curl -s -o /dev/null -w "%{http_code} %{content_type} $u\n" "$P$u"; done
  curl -s $P/ | grep -o '<link rel="manifest"[^>]*>\|<meta[^>]*theme-color[^>]*>'
  node "$C/manifest-probe.mjs" $P/ $P/explore/ > "$S/probe-live.txt"; cat "$S/probe-live.txt"
  ```
  It must show:
  - `version.txt` is the merge commit;
  - `200 application/manifest+json` (a `; charset` suffix is fine) and `200 image/png` three times;
  - 1 manifest link and 2 `theme-color` metas;
  - the probe as in (B), with `https://play.critterconnect.org/manifest.webmanifest` and appId `https://play.critterconnect.org/` on both pages.

  If any of it fails, follow rule 8's revert path.

**Final run (rule 7) must show:** (Q) and (B) as above. (E) has 0 failed checks, every `app:` check passing, (K) `[]` and (L) "same". The block's seconds and the run's minutes are in the Log, against Baseline's 16 min. The artifact is `$S/final-e2e/` (`report.json`, the screenshots including `12-app-*.png`, `run.log`); repeat it with (E). (CI) is green on the pushed final commit.

**Summary inputs (rule 7):**
- What H46's answers decide: done, waiting for Google's fix, or build the fallback (a later mission).
- News on https://issues.chromium.org/issues/407420295, read before writing the Summary.
- Known limits: finding 6; the bottom inset in the journal list and How to play.
- Follow-ups: a live manifest check in `deploy/check.sh`; a `short_name` if H46's step 1 label is cut off; a round lost when Android closes the app.

## Risks

- **CI's Chrome and the experimental override.** If Google Chrome rejects `Emulation.setSafeAreaInsetsOverride` or answers `getInstallabilityErrors` differently, S4 shows it. Fix it in a new step that fits that Chrome's protocol. Never skip the block on CI.
- **CI time.** The baseline job ran 13.5 to 14.6 min, so the block's 90 s budget keeps it near 16 min against the new 20. If a CI run goes over, cut the block's waits; don't raise the limit again.
- **The fail-first list may differ from S1's expectations**, for example a guard that fails on today's code. Explain each difference before S2. A layer the patch doesn't pad that reaches the top edge is in scope ("room for the camera"): pad it in S2 and record it.
- **The H number can be taken** by another mission between planning and S3: take the next free one.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX: none

SHOULD-CONSIDER:
1. `scripts/e2e.mjs:3540,3559` — Require HTTP 200 explicitly, reject redirects, and match the exact MIME type. Current checks accept other successful responses.
2. `scripts/e2e.mjs:975,3594` — Propagate `howTo(true)` evaluation errors. The caller ignores the swallowed failure.
3. `scripts/e2e.mjs:3509–3512` — Separate inset measurement from reporting to satisfy AGENTS.md’s command–query separation rule.
4. `scripts/e2e.mjs:3502–3504` — Derive portrait tab heights from `STANDING` to prevent inset values drifting apart.

No MUST-FIX, so no fix steps. The four SHOULD-CONSIDER items go to the Summary for the owner (test-script hardening, no app behavior).

## Release

- 2026-12-15 07:12 UTC. Rebase: no-op (`origin/main` still `5113b11f`). Full Verification re-run on `3da04db0` (code same as `1ab5aac9`): (Q) 0/0/371 pass (1 todo); (B) build ok, probe `/` `/explore/` errors `[]`, installability `[]`; (E) 1547/1547, `app:` 45/45, block 39 s, run 16.4 min; (K) `[]`; (L) same (run deleted after compare, artifact stays `$S/final-e2e/`). CI on head: `check` 3m39s, `e2e` 14m19s, both pass (https://github.com/kc0588615/phaser-june/actions/runs/49481993888).
- Merge: PR #107 → `77ba1f2b5efbe1591a3d8e09f514db2438713ead`.
- Deploy: `deploy critter-connect: live at https://critterconnect.org` (log `/srv/critter-ai/agent-state/missions/cc-android-install/deploy.log`).
- Smoke (Live): `version.txt` = `77ba1f2b`; `/manifest.webmanifest` 200 `application/manifest+json`; 3 icons 200 `image/png`; 1 manifest link + 2 `theme-color` metas; probe `/` and `/explore/`: manifest `https://play.critterconnect.org/manifest.webmanifest`, errors `[]`, installability `[]`, appId `https://play.critterconnect.org/` (`$S/probe-live.txt`).

Result: done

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
- 2026-12-15 05:19 UTC: Steps. Planner: S1 e2e `app:` block + CI 15→20 (fail-first on today's code), S2 apply patch (all `app:` pass, layout = baseline), S3 docs + handoff phone check, S4 PR + CI; Verification (Q)(B)(E)(A)(S)(K)(L)(CI)(Live). Plan only.
- 2026-12-15 05:45 UTC: S1. `app:` block in `scripts/e2e.mjs` (`underInsets`, `howTo(keepOpen)`), CI e2e limit 15→20. (Q) 0/0/371 pass. Fail-first (E) on today's code: 1547 checks, 32 failed, all `app:` (45 total), exactly the plan's fail list; guards pass (viewport-fit, menu, board bottom, app ≥ tab); ran to the end; (K) `[]`. Block 44 s, run 16.5 min (baseline 16). Artifact `$S/e2e-latest/`. Check names no longer embed the dev server's port.
- 2026-12-15 06:03 UTC: S2. Applied `$C/change.patch` as is (4 new, 7 changed). (Q) 0/0/371 pass. (B) build ok; probe on `/` and `/explore/`: manifest errors `[]`, installability `[]`, appId `http://localhost:3100/`; 1 manifest link, 2 theme-color metas (`$S/probe-local.txt`). (E) 1547/1547, `app:` 45/45; (K) `[]`; (L) same. Block 39 s, run 16.4 min. Artifact `$S/e2e-latest/`.
- 2026-12-15 06:06 UTC: S3. `AGENTS.md` and `docs/CLUE_MATCH.md`: one line each (built, phone check pending, safe-area rule). Handoff H46 added under Open: report §7 word for word (citations as links), 10 steps, 14 reply lines, no value in title. (Q) 0/0/371 pass (1 todo). Markdown only, no E2E.
- 2026-12-15 06:22 UTC: S4. PR #107 opened. (CI) run https://github.com/kc0588615/phaser-june/actions/runs/49476613758: `check` pass 3m28s, `e2e` pass 14m19s (limit 20); report 1547/1547, `app:` 45/45, block 31 s, run 13.1 min. CI's Google Chrome takes the inset override and `getInstallabilityErrors`.
- 2026-12-15 06:24 UTC: Code review (Astra) on `origin/main...HEAD`: APPROVE_WITH_CHANGES, MUST-FIX none; 4 SHOULD-CONSIDER (e2e.mjs: strict 200/MIME, `howTo(true)` errors, CQS in inset measure, tab heights from `STANDING`) for the Summary. No Gemini code review (brief doesn't ask). Plan only.
- 2026-12-15 06:47 UTC: Final Verification (rule 7) on `1ab5aac9`. (Q) 0/0/371 pass (1 todo). (B) build ok; probe `/` and `/explore/`: manifest errors `[]`, installability `[]`, appId `http://localhost:3100/`; 1 manifest link, 2 theme-color metas. (E) 1547/1547, `app:` 45/45, block 39 s, run 16.6 min (baseline 16); (K) `[]`; (L) same. Artifact `$S/final-e2e/` (4 `12-app-*.png`). (CI) on head: `check` 3m48s, `e2e` 14m24s, both pass (https://github.com/kc0588615/phaser-june/actions/runs/49479103694). Summary written, status done.
- 2026-12-15 07:12 UTC: Release. Rebase no-op; Verification re-run green (1547/1547, `app:` 45/45, (K) `[]`, (L) same); CI green; PR #107 merged `77ba1f2b`, deployed; live smoke passes (manifest/icons 200, installability `[]`).

## Summary

Critter Connect now installs on Android from Chrome's menu: the PWA manifest, blue globe icons (192, 512, maskable 512), and room for the camera (safe-area padding) at the top and sides of the game, globe, menu, journal and How to play. In a tab nothing changes at zero insets: the board and evidence rows keep their baseline sizes and the gem floors hold. The light bar colour works again (each `theme-color` tag now has a key). PR #107.

**Verification (final commit `1ab5aac9`):** typecheck, lint, `npm test` (371 pass, 0 fail, 1 todo) and build pass. Chrome's `Page.getAppManifest` and `Page.getInstallabilityErrors` show no errors on `/` and `/explore/` (`probe-local.txt`). `npm run e2e:fresh`: 1547/1547 checks, including the 45 new `app:` checks (manifest, head tags, nothing under a 51 px top / 48 px bottom inset, in the app and in a tab). App block 39 s, run 16.6 min against the baseline's 16. CI: both jobs pass, e2e 14m24s (its limit went from 15 to 20 min, see Decisions). Artifact: `/srv/critter-ai/agent-state/missions/cc-android-install/final-e2e/` (report.json, screenshots incl. `12-app-*.png`, run.log). To repeat it: `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh` (seed 7). The live check runs at the release.

**Reviews:** architecture: Fable, Astra and Gemini all APPROVE_WITH_CHANGES, every MUST-FIX resolved in Revision. Code review (Astra): APPROVE_WITH_CHANGES, no MUST-FIX. No Gemini code review (the brief doesn't ask for one).

**What the phone check (H46) decides:** it is waiting on the owner. All passes: done. A strip appears, but `chrome://flags/#web-app-short-edges-cutout-mode` clears it: waiting for Google's fix, nothing to build. The strip stays with the flag on: build the fallback (a later mission, with `check/fallback.patch` as its start). Step 3's "blank band under the board" answer settles the owner's other call: whether to drop the bottom gap in the installed app (report §4).

**Chromium issue 407420295** ("Edge-to-Edge not working for fullscreen PWAs"), read 2026-12-15: still open. The latest update (about September 2026) says the display cutout and inset changes have landed, but testing isn't verified yet. Some PWAs with `viewport-fit=cover` broke in manual checks, so the team proposed separate feature params for standalone and fullscreen. No fix version or rollout is announced. I read it through a summarizing fetch, so this isn't verbatim.

**Known limits:** finding 6 (`--ev-reserve` covers the top and sides only; `WIDE` is unchanged). The journal list and How to play don't pad the bottom inset.

**Follow-ups:** a live manifest check in `deploy/check.sh`; a `short_name` if H46 step 1's label is cut off; a round in progress is lost when Android closes the app in the background.

**Astra's SHOULD-CONSIDER items** (test script only, no app behavior), for the owner:
1. `scripts/e2e.mjs`: require exactly 200 and the exact MIME type for the manifest and icons.
2. Propagate `howTo(true)` errors.
3. Split the inset measurement from its reporting (CQS).
4. Derive the portrait tab heights from `STANDING`.

**Production content build:** not needed (no content change).

**Release:** merged (PR #107, `77ba1f2b`) and deployed 2026-12-15; live smoke passes (manifest + icons 200, installability `[]` on `/` and `/explore/`). H46 can start now.
