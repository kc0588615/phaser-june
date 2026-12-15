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
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

**Verdict:** apply `$C/change.patch` as it is. It is minimal and correct, and it follows the codebase's own patterns. What it lacks is the E2E: the brief puts that in `scripts/e2e.mjs`, and the scratch harness must not be copied over. Add the two doc lines. Two small additions follow (M2, S1). The rest of this section explains why.

### Findings (current code, ranked)

1. **The top row sits under the camera once Chrome draws into the cutout** (bug). `viewport-fit=cover` is already set (`src/pages/_app.tsx:13`; the live HTML has it), so `env(safe-area-inset-*)` becomes non-zero as soon as Chrome lets the page reach the cutout: in the installed `fullscreen` app, and with today's menu "Full screen" switch. Today only the bottom is handled: `AnimalGame.tsx:586` pads the bottom only, `GlobeScreen.tsx:51` pads nothing, the full-height journal panel (`JournalSheet.tsx:29`) pads nothing, How to play (`AnimalSheets.tsx:821`) has only `p-m`, and `--ev-reserve` (`globals.css:97,102`) counts only the bottom inset. Fix: the patch. Each layer that reaches the top edge pads it. The bottom drawers (`Sheet`, Out of moves, field guide) stop at 85 to 92 dvh, or below `<main>`'s padded content, so they need nothing.
2. **The light `theme-color` never reaches the page** (bug). `_app.tsx:14-15` has two metas with the same `name`. next/head's `unique()` (`node_modules/next/dist/shared/lib/head.js`) keeps only the last one unless they're keyed, and the live HTML has only the dark one. Fix: the patch's `key`s. That is next/head's documented dedupe interface (`node_modules/next/dist/docs/02-pages/04-api-reference/01-components/head.md`), and a keyed `name` meta skips the name check.
3. **There's no manifest and there are no icons**, so the page can't be installed. Fix: the patch.
4. **The patch has no E2E.** The scratch harness (`$C/scratch-check.mjs`) runs beside the real one: it imports `cdp.mjs` from another worktree, runs on port 3100 against `next start`, compares with the live site, and tests the out-of-scope fallback tap. The brief requires the checks in `scripts/e2e.mjs`, the suite CI runs. See M1.
5. **The manifest duplicates a constant** (DRY). `theme_color` and `background_color` are copies of `THEME_COLORS.dark` (`src/lib/theme.ts:8`), and a static JSON file can't import it. The e2e already has a rule for this: `importSrc` exists so that "checks read the app's own constants, never a copy" (`e2e.mjs:96-108`). See M2.
6. **Minor, partly pre-existing:** the lg `--ev-row` (`globals.css:112`, `100dvh - 304px`) ignores `<main>`'s vertical padding. This was already true of the bottom inset, and the patch adds the top one. On a screen at least 1024 px wide and 508 to 616 px tall that has insets, the witness-notes column loses the insets' height. It scrolls, so nothing is hidden or under the camera. See S1.

**Checked and fine:**
- **Safe-area padding stays on each component, with no shared utility.** Arbitrary `env()` values on each element are the established pattern: six uses today (`Sheet.tsx:36,40`, `PlaceCard.tsx:18`, `PlaceList.tsx:20`, `AnimalSheets.tsx:556,739`, `AnimalGame.tsx:586`). Each new site pads a different set of sides: the game pads all four, the globe top and sides, the journal top and right, How to play the top only. An element that already has padding uses `max(var(--space-*), env(…))`, as `Sheet` does.
- **With zero insets (a tab), nothing changes.** `env()` resolves to 0, so every changed declaration computes as it does today. I checked this in headless Chromium 145: padding is `0px` and `--ev-reserve` is `calc(92px + 0px + 0px)`, including after clearing an override with `{}`. The existing e2e checks already run at zero insets, and they are the proof for the brief's no-insets clause: the gem floors at 8 viewports (`e2e.mjs:1008`), the ux7 board heights 390 and 299 (`:1024`), and the 375x548 and 320x720 fits. `report.layout` records the sizes, so the final run can be diffed against the baseline's.
- **The board in the app is never smaller than in a tab** (scratch measurements): 407→411, 265→321, 227→227 (equal at 360x640, because the `roomy` status line's 56 px matches the address bar's 56), and 349→387 sideways.
- **The manifest fits the app.** `id`, `start_url` and `scope` `/` cover `/` and `/explore/`. `trailingSlash: true` doesn't redirect paths with an extension (scratch: 200). Next's static server (`serve-static` → `send`/mime) serves `.webmanifest` as `application/manifest+json`, the same under `next dev` (the e2e) and `next start`, and Caddy only proxies. Chrome's install criteria are met: a name, 192 and 512 icons, `start_url`, `display: fullscreen`, and no service worker needed. The Chromium 145 probe shows no manifest errors and no installability errors, with appId `/`. There's no `short_name`, so the launcher label may be cut off. That isn't an installability error, and the name is the owner's call (S3).
- **Next 16 has no manifest file convention for the pages router** (`app/manifest.ts` is App Router only), so `public/` plus a `<link>` is the way. `_document` is the right place for a static tag shared by every page (`docs/02-pages/03-building-your-application/01-routing/06-custom-document.md`). The viewport meta stays in `_app`, through next/head.
- **The icons ship:** `.dockerignore`'s `*.png` only covers the repo root. The live 200 is the proof.

### Target design

- **Static files:** `public/manifest.webmanifest` and `public/icons/app-{192,512,maskable-512}.png`, exactly as in the patch.
- **Head:** `_document` gets the manifest `<link>`; `_app` gets the keyed `theme-color` metas. Both as in the patch.
- **Layout:** as in the patch. The rule from now on: a screen pads its `<main>`, and a fixed layer that reaches the top edge pads `env(safe-area-inset-top)` itself. `--ev-reserve` mirrors `<main>`'s vertical padding, and its comment says so.
- **E2E (M1, M2):** one new block in `scripts/e2e.mjs` on the main tab. Placement: after the "Anywhere" load-time block and before the closing `no console errors` and `no failed requests` checks, so its errors are caught and the earlier counts and timings don't move. Wrap it in `try/finally`, and in the `finally` restore the insets to explicit zeros and the 390x844 viewport. Reuse `goto`, `loadBoard`, `setViewport`, `sleep`, `screenshot`, `check`, `evaluate`, `page` and `importSrc`. Add only one page-side helper, `underInsets(root, insets)` (the scratch's `hidden`), and measure the board through `section[aria-label="Game board"]`, as ux7 does. Store the results in `report.app`. The checks:
  - a. **From Node:** the manifest returns 200 as `application/manifest+json`, with `display: fullscreen` and `id`, `start_url` and `scope` all `/`. **M2:** `theme_color` and `background_color` equal `THEME_COLORS.dark`, read through `importSrc('lib/theme.ts')`. Each icon returns 200 as `image/png`; in the page, its decoded size matches `sizes`, and the maskable icon has no transparent pixels.
  - b. **On `/` and `/explore/?seed=…`:** `Page.getAppManifest` returns url `${BASE}/manifest.webmanifest` and `errors: []`, and `Page.getInstallabilityErrors` returns `[]`. In the DOM after hydration: one manifest link, two `theme-color` metas matching `THEME_COLORS.light` and `.dark` with their media queries, and a viewport that includes `viewport-fit=cover`.
  - c. **With 51 px top and 48 px bottom insets, at 411x914, 390x844 and 360x640:**
    - `underInsets` is empty for the game's `<main>`, the menu, the journal, How to play (More tips open, "Let's play" in view) and the globe's `<main>`.
    - The board's bottom is at or above h − 48.
    - The board in the app is at least as big as in a tab, where the tab is zero insets at w × (h − 51 − 56 − 48).
    - Screenshots at 411x914: the game, the journal and How to play.

    Order of calls: set the insets, then the viewport, then `sleep(800)`, as the gem-floor loop waits for Phaser to re-fit. This is "the page in a tab" in the brief's sense: headless Chrome can't emulate `display-mode`, so insets on an ordinary page stand in for both the installed app and the tab's Full screen switch.
  - d. **No new zero-inset checks:** the existing ones already cover that.
  - **Not ported:** the live comparison (the e2e runs locally), the saved-data checks (unchanged behaviour), the fallback tap (out of scope) and `prefers-color-scheme` emulation (that tests the browser, not our tags).
  - **Fail loud:** don't wrap the CDP calls in a `.catch` that would turn a missing `Emulation.setSafeAreaInsetsOverride` (experimental) into a pass. If CI's Chrome lacks it, the run must fail.
- **Docs:** replace "not built yet" in `AGENTS.md:66` and `docs/CLUE_MATCH.md:17` with: built, phone check pending. The `CLUE_MATCH.md` line also names `public/manifest.webmanifest` and the rule that layers reaching the top edge pad the top inset.
- **For the planner (Verification):**
  - **Zero-inset proof:** the final run's `report.layout` is identical to `$S/baseline-e2e/report.json`'s.
  - **Live:** run `node $C/manifest-probe.mjs` on live `/` and `/explore/` (no repo script needed), and check `/manifest.webmanifest` and the three icons with `curl -sI` for status and content type.

**Items:**
- **M1:** the E2E block above, in `scripts/e2e.mjs`, not the scratch harness and not a new script.
- **M2:** the e2e checks the manifest's colours against `THEME_COLORS.dark` (the DRY guard for a copy the code can't remove).
- **S1:** define once in `globals.css`'s `:root` `--safe-y: calc(env(safe-area-inset-top) + env(safe-area-inset-bottom))`, commented as `<main>`'s vertical padding in `AnimalGame`. Use it in both `--ev-reserve` lines, `calc(92px + var(--safe-y))` and `calc(148px + var(--safe-y))`, and in the lg `--ev-row`, `calc((100dvh - 304px - var(--safe-y)) / 6)`. Phones get the same result as the patch, and zero insets are unchanged everywhere.
- **S2:** add one sideways case to (c): 914x411 with insets top 24, left 51, right 48, bottom 0, checking the game and the globe for `underInsets` and board ≥ tab. The brief's scope includes the sides.
- **S3:** in the handoff, step 1's reply line also asks for the label shown under the icon. A `short_name` waits for the owner.

### Rejected alternatives

- **A shared Tailwind `@utility` for safe-area padding, or one shared class:** it would be a second way to do what six call sites already do, and each site pads different sides.
- **Padding `<body>` or `#__next` once:** fixed `inset-0` layers ignore it, the `h-dvh` mains would overflow, and it means more churn.
- **`src/app/manifest.ts` importing `THEME_COLORS`:** it brings the App Router into a pages-only app for one colour. M2 guards the copy instead.
- **An API route or build step that generates the manifest:** a dynamic route or an extra step for what is a static file.
- **Moving the `theme-color` metas to `_document`:** it works, but it splits the head tags across two files, and `key` is the documented interface.
- **Keeping the scratch harness or adding a separate e2e script:** that's a parallel harness, and CI runs `e2e.mjs`.
- **Emulating `display-mode: fullscreen`:** headless Chrome can't do it. The inset emulation covers the layout.

## Architecture review (Fable)

## Architecture review (Astra)

## Architecture review (Gemini)

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-15 04:40 UTC: Baseline. Typecheck, lint, unit (371/0) and E2E (1502/1502) pass on `5113b11f`; the report's patch still applies.
- 2026-12-15 04:47 UTC: Architecture. Architect: apply `$C/change.patch` as is; M1 e2e block in `scripts/e2e.mjs`, M2 manifest colours vs `THEME_COLORS.dark`; S1 `--safe-y`, S2 sideways case, S3 icon label in phone check. Plan only, no code.

## Summary
