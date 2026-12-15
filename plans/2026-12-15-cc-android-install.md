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
- [ ] Architecture: `architect` writes findings and the target design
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

## Summary
