---
mission: cc-android-app
project: critter-connect
branch: agent/cc-android-app
status: done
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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-14, branch = `origin/main` `ca5a9e5e` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-android-app`.

- **Not run, by the brief** (Markdown-only branch): typecheck on its own, lint, unit, E2E. No migration: no DB work in this mission. `.env.local` points at the dev copy, not live.
- **Scratch check is possible here:** `npm run build` (typecheck + `next build`) exit 0 in 35 s; `next start -p 3100` serves `/` and `/explore/` 200, `/manifest.webmanifest` 404. Log `$S/check/baseline-build.log`. `.next` deleted after.
- **Manifest probe, before any change:** `node $S/check/manifest-probe.mjs <url>...` prints Chrome's own `Page.getAppManifest`, `Page.getInstallabilityErrors`, `Page.getAppId` (Chromium 145, headless). Local `/`, local `/explore/` and live `/` all report `no-manifest`, so a later pass means something. Output `$S/check/baseline-probe.txt`. Reuse it for the scratch copy.
- **Brief's facts rechecked, all hold:** live `a3cf7efa`; `/manifest.json`, `/manifest.webmanifest`, `/sw.js` 404 live (so is `/.well-known/assetlinks.json`); the menu switch (`AnimalSheets.tsx:513-520`) is the only full-screen code; `_app.tsx:13-15` sets `viewport-fit=cover` and both `theme-color` tags; Caddy proxies all of play. to the app.
- **Deploy would ship beyond this branch:** PR #105 only (`citations.json`, `profiles.ts`, one test).
- **Code pointers for question 3** (no conclusions here): `next.config.mjs` (`trailingSlash`, redirects `/clue-match`, `/login`); saved state: `src/components/animalBoard/savedGame.ts`, `src/components/clueGame/useJournal.ts`, `useWordsLearned.ts`, `src/components/animalBoard/autoRuleOut.ts`, `src/game/sfx.ts`, `src/lib/theme.ts`; outside links: `FactsWithSources.tsx`, `JournalSheet.tsx`, `SpeciesPortrait.tsx` (all in `src/components/clueGame/`); heights and safe areas: `globals.css:87-105`, `AnimalGame.tsx:586`.
- **Icon art:** the brief's list of `public/` misses that `docs/brand/logo/` also has art: `app-icon-512.png` (512×512 RGBA), `master-symbol.svg`, `master-symbol-small.svg`. `sharp` is in `node_modules` (no ImageMagick or rsvg here).
- **Tools:** `astra-review` logged in, no cooldown; `agy` 1.5.30 lists `gemini-4-neon-high`. Disk 8.7 GB free.

## Architecture

A research method, not a code design. It takes no position on questions 1–6. The one prompt all three models get is `$S/research/prompt.md`.

### Findings

**Code facts** are in the prompt, each opened on 2026-12-14. Those questions 2 and 3 turn on:
- Client-side navigation joins the two pages (`GlobeScreen.tsx:59,79`, `AnimalSheets.tsx:534`).
- The round in progress is in `sessionStorage`, cleared when the globe opens (`GlobeScreen.tsx:26`). Nothing handles browser history.
- `theme-color` follows the system, not the menu's pick (`_app.tsx:14-15`, `theme.ts:17-20`).

**Risks, and what handles each:**

| Risk | Handling |
|---|---|
| Answers leak through Log, Decisions, commits, the runner's `.log` and `.events` (copies of each final message and `SUMMARY:`), and `$S`, where Astra and Neon start | Independence rule, below |
| `astra-review --task` adds two lines that tell Astra to read this plan | No position here; the prompt allows only Brief and Baseline |
| Astra's wrapper discards answers containing "bwrap" or "sandbox … fail/denied"; a timeout returns nothing | The prompt bans those words; question 2 first, writing from minute 40 |
| Links cited but never opened | Opus opens every link the report uses |
| Agreement resting on one source; stale pages | Count original sources, not models; record version and page date |
| Opus is both a researcher and the judge | A verdict rests on an opened source, never on who said it; Fable checks |
| Headless is desktop Chromium 145 | It proves manifest parsing and layout, never Android's bars |

### Method

1. **Claude**: its session answers the prompt itself.
2. **Astra**, from `$S`: `astra-review --task research/prompt.md <absolute plan path>` (a repo-relative path fails there).
3. **Neon**, from `$S`: the brief's command; `.status` must be `SUCCESS`; keep `.response`.

Write to `research/<model>.part`; rename to `<model>.md` once complete: exit 0, all 11 headings, a grid with cases A–G, a filled section 10. Never edit or fill in an answer; the report names any gap. `git status --short` must match before and after each run.

**If a run fails.** Astra: exit 3, `MISSION_WAIT_ASTRA`; exit 4, a handoff item, then go on; exit 5, one retry next session. Neon: one retry next session. After that, go on with two and say so.

**Independence rule.** Until all three are saved, Log, Decisions, commits, `SUMMARY:` and the session's final message say only "`<model>`'s answer saved, complete". Each saved file gets `chmod 000` until the comparison.

### Comparison

`$S/research/claims.md`, one row per claim: claim · question or option × case · Claude · Astra · Neon · original sources · label · what Opus opened (URL, page date, quote) · verdict (stands, corrected, dropped, unknown until tried on a phone).

- Open first: disagreements, then every cell that decides the ranking, then claims only one model made.
- **Settling:** for what Chrome does now, source at a release tag or a dated bug comment beats documentation, and newer beats older. A specification says what should happen, not what does. Blogs only when nothing else exists.
- Still conflicting, or only for old versions: **unknown until tried on a phone**, even if all three agree.

### Ranking

Only after every verdict is filled in:

1. **Gate:** own icon, and full screen on a cold launch. A settled failure rules an option out.
2. Order the rest from simplest to most complex: files + accounts and keys + recurring chores. Store terms, content licence and rules for kids count here.
3. Start with the simplest. Move to a more complex one only if it has fewer `stuck` cases (the prompt's cell states), on cells settled for both. Count A, B, C and F first (ordinary play); D, E and G only break a tie there. `unknown` is neither pass nor failure.
4. **Fallback:** the best remaining option that doesn't depend on the same mechanism in the winner's `unknown` or `stuck` cells.
5. If an unknown could change the winner, say so and test it first in the phone check.

### Report

Word budgets in brackets; sections 6 and 10 aren't counted.

1. Recommendation and fallback, at most 5 plain sentences (100)
2. The one table. Columns: options. Rows: install, how full, cases A–G, files, accounts, upkeep, how a deploy arrives. Cells labelled and linked (notes 50)
3. Full screen by case, winner and fallback; Samsung Internet, Firefox (250)
4. What the game needs (300)
5. What isn't needed (160)
6. Files to change, exact text
7. Phone check, at most 10 steps; iPhone (260)
8. Where the models agreed and disagreed, how settled (200)
9. Checked here, not provable here, still unknown (160)
10. Sources with dates

### Scratch check

- **Copy:** `$S/scratch`, from `git archive HEAD`, `cp -al` of `node_modules` (hard links, so no `npm install` there) and `.env.local`. Tried: builds in 40 s, 94 MB, serves on 3100. One build at a time.
- **Whichever option wins:** added files return 200 with the right type; both pages load without console errors, light and dark; board and grid heights with and without the bars' height and with insets (`Emulation.setSafeAreaInsetsOverride` works here; emulating `display-mode` doesn't); what survives back mid-round and a fresh tab.
- **A manifest:** `manifest-probe.mjs` on `/` and `/explore/`, against `baseline-probe.txt`; explain every remaining error.
- **Not a manifest:** check its web-side files and game changes as above. An app package isn't built; the report says so.
- **Keep** the patch, output, screenshots and commands in `$S/check/`. Then free 3100 and delete the copy.

### Docs and draft brief

One line each in `docs/CLUE_MATCH.md` (the game) and `AGENTS.md` (Docs Map). `$S/next-brief.md` follows the template: section 6 is its scope, the phone check an owner handoff item. Don't start it.

### Sessions (10)

Baseline · Architecture · Steps, with the skipped reviews · Claude · Astra · Neon · Comparison and ranking · Scratch check, report, doc links, draft brief · Fable's review, decisions, Verification and Summary (one step) · Release. Each retry adds one.

### Rejected alternatives

- **Majority vote:** three models can repeat one wrong page.
- **Weighted scores:** weights can be fitted to a favourite; the brief's rule is already a procedure.
- **Building a test app package:** keys are out of scope, and nothing here can run it.

## Architecture review (Fable)

Skipped: research mission, by the brief

## Architecture review (Astra)

Skipped: research mission, by the brief

## Architecture review (Gemini)

Skipped: research mission, by the brief

## Revision notes

None needed: no reviews.

## Steps

One item per session, in order. Shell state doesn't carry over, so start each Bash call with:

```bash
S=/srv/critter-ai/agent-state/missions/cc-android-app; W=/srv/critter-ai/worktrees/cc-android-app
P=$W/plans/2026-12-14-cc-android-app.md; R=$W/docs/research/2026-12-13-android-app.md
```

**Rules for S1–S3** (besides Method and its independence rule)

- **Check** an answer without reading it: `answer_ok $S/research/<model>.part`.

  ```bash
  answer_ok() { awk -F'|' '
    /^## [0-9]+\./ {s=$0; sub(/^## /,"",s); s+=0; h[s]=1; next}
    s==2 && /^\|/ {r=$0; gsub(/[ *`]/,"",r); if (r ~ /\|A[^|]*\|B[^|]*\|C[^|]*\|D[^|]*\|E[^|]*\|F[^|]*\|G/) g=1; if (r ~ /^\|O[0-9]/) {o++; if (NF<9) x++}}
    s==10 && /https?:/ {u++}
    END {for (i=1;i<=11;i++) if (!h[i]) print "missing section " i
      printf "grid A-G: %s, option rows: %d (%d short), source lines: %d\n", g?"yes":"NO", o, x, u}' "$1"; }
  ```

  Complete: no `missing section`, `grid A-G: yes`, 0 short rows, some option rows and source lines. If it complains, look at that line only: odd formatting isn't a gap.
- **Save:** `mv $S/research/<model>.part $S/research/<model>.md && chmod 000 $S/research/<model>.md`. Log, commit and `SUMMARY:` all say `<model>'s answer saved, complete`, or `saved, incomplete: section <n>`.
- **Failed run** (bad exit, or no grid or no sources): `mv` the `.part` to `<model>.failed-<n>`, `chmod 000` it, leave the step unchecked, log `<model>: run <n> failed, exit <code>`, commit, push, `MISSION_CONTINUE`. The next session is the one retry. After a second failure, check the step off as `unavailable` and go on. Never print or quote a failed run's output beyond its first line: the script adds the end of the model's own session.
- **Done when:** `stat -c '%a %n' $S/research/*.md` shows 0 for the answer, and `git status --short` in `$W` is the same before and after the run.

**Opening pages (S1, S4, S6).** Search with `WebSearch` (load it with ToolSearch). Fetch tools paraphrase, so take quotes and dates from the page itself: `curl -sL --max-time 20 <url>`. Pages built by scripts, such as issues.chromium.org: `timeout 60 ~/.local/bin/chrome-nosandbox --headless=new --virtual-time-budget=15000 --dump-dom <url>`. Chromium source at a release: `curl -sL 'https://chromium.googlesource.com/chromium/src/+/refs/tags/<version>/<path>?format=TEXT' | base64 -d`. (All three tried here.)

- [x] S1. Claude's answer: follow `$S/research/prompt.md` yourself, in full, under its own rules (what to read, time plan, format, banned words). No subagents: it's one researcher's answer, like the other two. You are also the caller, so write the answer to `$S/research/claude.part`, section by section, and nowhere else: no notes, no memory files. Then check and save.
- [x] S2. Astra's answer: in one Bash call, timeout **7260000 ms**:

  ```bash
  ( cd "$S" && astra-review --task research/prompt.md "$P" >research/astra.part ); echo "exit $?"
  ```

  Exit 0: check and save. Exit 3: `rm` the `.part`, log `Astra out of usage, waiting`, commit, push, end with `MISSION_WAIT_ASTRA`; it doesn't count as the retry. Exit 4: add a handoff item (`codex login --device-auth`; `Blocks: Astra's answer`), check off as `unavailable` and go on; if the owner answers before S4 starts, run S2 then. Exit 5: a failed run.
- [x] S3. Neon's answer: in one Bash call, timeout **3720000 ms**:

  ```bash
  ( cd "$S" && timeout --kill-after=60 3600 agy -p "$(cat research/prompt.md)" --output-format json --model gemini-4-neon-high \
      --mode plan --dangerously-skip-permissions </dev/null >research/neon.json ); echo "exit $?"
  jq -r .status "$S/research/neon.json"; jq -r '.response // empty' "$S/research/neon.json" >"$S/research/neon.part"
  ```

  Exit 0 and `SUCCESS`: check, save, `rm` the `.json`. Anything else, usage limit and login included: a failed run (treat the `.json` like the `.part`). For an expired login, also add a handoff item (as critter-ai: `agy`, then the browser link and code).
- [x] S4. Comparison and ranking: `chmod 644 $S/research/{claude,astra,neon}.md`, then do Comparison and Ranking.
  - `$S/research/claims.md` starts with `| # | Claim | Question or option × case | Claude | Astra | Neon | Original sources | Label | Opened: URL, page date, quote | Verdict |`. Rows: every section 8 claim, every grid cell (an option that can't have its own icon needs only the row that says so), and every disagreement in sections 3–6. Merge duplicates.
  - Fill in a row's verdict as soon as its source is open, so a stopped session can resume at the first empty one. If it's too much for one session, commit and split off S4b.
  - A page that won't open: official mirror, then web.archive.org, then another original source. If none opens, the claim is dropped, or `unknown until tried on a phone`.
  - Then `## Ranking` in the same file: the gate, the order with its counts, the pick, the fallback, and any unknown that could change the pick. Record pick and fallback under **Decisions**; the independence rule ends here.
  - Done when `awk -F'|' '/^\|/ && $(NF-1) ~ /^ *$/' $S/research/claims.md` prints nothing, and every row the ranking uses has a URL, date and quote.
- [x] S5. Scratch check, report, doc links, draft brief: in this order; if the check fills the session, commit and split off the rest as S5b.
  1. **Change:** make the scratch copy as in `run.sh` below, then `git add -A && git commit -qm base` in it (it's its own repo; `.env.local`, `node_modules` and `.next` are ignored). Make the recommended change there. `git add -A && git diff --cached --binary >$S/check/change.patch`.
  2. **Check:** write `$S/check/scratch-check.mjs` for the Scratch check list, on `startBrowser` and `openPage` from `$W/scripts/cdp.mjs`. It prints each check and `N/N checks passed`, exits 1 on a failure, and writes `scratch-check.json` and screenshots to `$S/check/`. Then `$S/check/run.sh`, which repeats everything from a clean copy (Bash timeout 600000 ms; the part up to the probe was tried here with a dummy patch: 47 s, 3100 freed, copy gone):

     ```bash
     #!/bin/bash
     set -euo pipefail
     S=/srv/critter-ai/agent-state/missions/cc-android-app; W=/srv/critter-ai/worktrees/cc-android-app; C=$S/check; X=$S/scratch
     ! ss -ltn | grep -q ':3100 ' || { echo 'port 3100 is busy' >&2; exit 1; }
     trap 'fuser -sk 3100/tcp || true; rm -rf "$X"' EXIT
     rm -rf "$X"; mkdir "$X"; git -C "$W" archive HEAD | tar -x -C "$X"
     cp -al "$W/node_modules" "$X/"; cp "$W/.env.local" "$X/"
     cd "$X"; git init -q; git apply "$C/change.patch"
     npm run build >"$C/build.log" 2>&1
     npx next start -p 3100 >"$C/serve.log" 2>&1 &
     timeout 30 bash -c 'until curl -sfo /dev/null http://localhost:3100/; do sleep 1; done'
     node "$C/manifest-probe.mjs" http://localhost:3100/ http://localhost:3100/explore/ >"$C/probe.txt"
     CHROME_PATH=$HOME/.local/bin/chrome-nosandbox node "$C/scratch-check.mjs"
     ```

     Port busy: find whose it is (`ss -ltnp`) and wait; never kill another mission's server. A failed check: fix the patch and run again. If the change itself can't work, go back to Ranking with that as a settled failure, and record it under **Decisions**.
  3. **Report** `$R`, as in Report, with headings `## 1. …` to `## 10. …`. Cite inline as `[n](url)`. Section 6 is the patch's text; for an image, the exact command that makes it. Section 10 is a list, not a table: `- [n] title, URL, page date (YYYY-MM-DD, YYYY-MM or "no date shown"), versions`. The table in section 2 stays the only one.
  4. **Doc links** and **draft brief**, as in Docs and draft brief.
  - Done when Verification 1–6, 8 and 9 pass.
- [x] S6. Fable's review, decisions, Verification, Summary:
  1. Run the `architecture-reviewer` subagent with this prompt: "Review a finished research report, not an architecture. Report: `$R`. Evidence: `$S/research/claims.md`, the three answers beside it, `$S/check/`. Brief and rules: this plan (`$P`). Check: (a) each claim the recommendation rests on: open its source yourself (you have only Bash: use the plan's Opening pages commands) and say if it doesn't support the verdict, describes an old version, or should be unknown; (b) the ranking follows the plan's Ranking rules and doesn't favour Claude's own answer; (c) facts about this repo's code; (d) section 6 matches `change.patch` and is complete enough to hand over; (e) every Definition of done bullet, and whether a non-programmer can follow section 1. Write your review under `## Report review (Fable)`, not under Architecture review, in your usual VERDICT / MUST-FIX / MISSED / SHOULD-CONSIDER form. Edit only the plan." (Fill in the paths.) If it can't run, log that and retry next session; after a second failure write `Skipped: <reason>` there and say so in the report and Summary.
  2. Below the review add `Decisions:`, one line per item: fixed (where) or rejected (why). Fix the report; keep `claims.md` and the draft brief in step. If the change's text changes, update `change.patch`.
  3. Run the full Verification, put its results in the Log, write the **Summary** (Verification 7), set `status: done`, and end with `MISSION_CONTINUE`: the release is next.

## Verification

Run all of it in S6, after the fixes, with the variables from Steps and these helpers. Nothing here needs typecheck, lint or the game's E2E (Markdown only).

```bash
cd "$W" && git fetch -q origin
u() { grep -oE 'https?://[^] )>"`|]+' | sed 's/[.,;:]*$//' | sort -u; }      # URLs in stdin
sec() { awk -v n="$1" '/^## /{s=$2+0} s==n' "$R"; }                             # one report section
```

1. **Only Markdown.** `git diff --name-only origin/main...HEAD` lists exactly `AGENTS.md`, `docs/CLUE_MATCH.md`, the report and this plan. `git diff origin/main...HEAD --stat -- AGENTS.md docs/CLUE_MATCH.md`: one line added to each. `git status --short`: empty after the commit.
2. **Report.** Headings 1–10 in order (`grep -n '^## ' $R`). Section 1 is at most 5 sentences. One table: `grep -cE '^\|[ :|-]+\|$' $R` prints 1. Words, without tables, sections 6 and 10 and link addresses, at most about 1,500:
   ```bash
   awk '/^## /{n=$2+0; skip=(n==6||n==10)} /^```/{f=!f; next} !skip && !f && !/^\|/' "$R" | sed -E 's/\]\([^)]*\)/]/g' | wc -w
   ```
   Questions 1–6, the iPhone paragraph and the licence and kids point are each answered (read it against the Brief).
3. **Links and dates.** Each prints nothing, or only what's explained in the Log:
   ```bash
   comm -23 <(awk '/^## /{s=$2+0} s!=6' "$R" | u | grep -v critterconnect.org) <(sec 10 | u)             # cited, not in Sources
   comm -23 <(sec 10 | u) <(u <"$S/research/claims.md")                                                  # never opened by Opus
   sec 10 | grep -E 'https?:' | grep -vE '20[0-9]{2}-[01][0-9]|no date shown'                            # undated
   sec 10 | u | while read -r x; do echo "$(curl -sLo /dev/null --max-time 20 -w '%{http_code}' "$x") $x"; done | grep -v ^200
   for f in AGENTS.md docs/CLUE_MATCH.md "${R#$W/}"; do grep -oE '\]\([^)#: ]+[)#]' "$f" | sed -E 's/^\]\(//; s/[)#]$//' \
     | while read -r l; do [ -e "$(dirname "$f")/$l" ] || echo "$f: $l"; done; done                     # broken repo links
   ```
   A site that refuses `curl` counts if it opens in headless Chrome.
4. **Three answers.** `wc -w $S/research/{claude,astra,neon}.md` and `answer_ok` on each: complete, or the report's section 8 names the gap or the missing model. Section 8 says where they agreed, disagreed, and how each disagreement was settled. S4's `awk` check on `claims.md` still prints nothing.
5. **Scratch check, run again.** `bash $S/check/run.sh` (Bash timeout 600000 ms) ends with `N/N checks passed`. `git apply --check $S/check/change.patch` exits 0. For a manifest, this shows `parse: []` and `install: []` for both pages (Baseline: `no-manifest`), or section 9 explains each error as headless or localhost only:
   ```bash
   jq -sc '.[1:][] | {url, parse: .manifest.errors, install: [.installabilityErrors[].errorId], appId: .appId.appId}' "$S/check/probe.txt"
   ```
   Section 9 says this can't prove how the bars behave on a real phone. Artifact: `$S/check/` (patch, logs, `probe.txt`, `scratch-check.json`, screenshots); repeat with the same command.
6. **Cleaned up.** `test ! -e $S/scratch && ! ss -ltn | grep ':3100 '` exits 0.
7. **Review and Summary.** `## Report review (Fable)` has a verdict and a decision per MUST-FIX, MISSED and SHOULD-CONSIDER item. The Summary gives the recommendation and fallback, its size (`git apply --stat $S/check/change.patch`), what's unknown until tried on a phone, the draft brief's path, Fable's verdict, any model that was unavailable, and the artifact with its command.
8. **Phone check.** Section 7 has at most 10 steps, covers cases A–G, and each says what a pass looks like. Every `unknown` in section 9 is in it.
9. **Draft brief.** `grep '^## ' $S/next-brief.md` gives the template's six headings (Goal, Why, Scope, Definition of done, Decision rules, Notes); its scope is section 6, and the phone check is a handoff item. Not started: `mission status` doesn't list it.
10. **Release smoke** (the release unit, after `deploy critter-connect`): `https://play.critterconnect.org/version.txt` is the merge commit, `/` and `/explore/` return 200, `/manifest.webmanifest` is still 404. The deploy also ships PR #105, as the Brief says.

## Code review (Astra)

Skipped: research mission, no code

## Report review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. **Section 7 can't tell the cases apart once a strip appears.** The strip survives Home and a relaunch from the icon "until the Chrome process is killed" ([8] #186), and steps 6, 7 and 8 pass "as step 4". After a strip at step 4 they fail whatever the phone does, so section 9's unknowns for steps 6 and 7 stay unknown, and step 10's "repeat the failed step" names no single step. Add one sentence above step 1 (not an eleventh step): if a strip appears, write the step down, force-stop Chrome (Settings, Apps, Chrome, Force stop), open the game again and go on; step 10 then repeats every step written down. Keep the draft brief's handoff copy in step.
2. **Section 2, TWA column, "How full: whole screen · src [3]".** [3] hides the bars; it says nothing about where the page draws. The report's own [10] says otherwise for Android 15 and later: with `enable_twa` off, the layout "continues to consume system bar and display cutout insets and pad the root" even in immersive mode (#1), and on stable 156 "viewport-fit=cover stays fitted" (#15). Write: bars hidden; the page stops short of the camera area on Android 15+ · src [10]. It supports the ranking (a TWA is less full than the pick today), so section 3's TWA paragraph can say it too. Same row, the pick's cell: add user [8] (#175, #186: the page is the screen's full height at a cold launch with the fix off), since [2] also only hides bars.

MISSED:

3. **With the fix on, the hidden bars' heights come back as blank bands.** Chrome then reports those heights to the page as safe areas: [34] reads them "ignoring visibility" (same lines at 159), and [10] #2 measured 51 and 48 px on a Pixel 6a with the bars hidden. The game's existing bottom padding leaves a band where the navigation bar was (48 px with three buttons), and on a phone with no camera cutout the new top padding leaves one too. `scratch-check.json` already has the cost: board 227 px with those insets against 299 without on 360 × 640, and 321 against 360 on 360 × 740. Section 4 says only "never smaller than in the tab", so the owner isn't told that after Google's fix the board gets back the address bar's height and no more. Say it in section 4's Board item; add to step 3 "note any blank band under the board, and whether the phone uses three buttons or gestures"; name the follow-up (no bottom padding in the installed app, where swiped-in bars lie over the page) as the owner's call after the phone check. By the same code, with the fix off only the camera cutout is reported, so today's phones gain more.
4. **A cold start loses the round, and the report doesn't say so.** `start_url` is `/`, and the globe clears the saved round as it opens (`GlobeScreen.tsx:26`). So when Android has closed the app in the background, the icon opens the globe and the round is gone, unless Chrome restores the app's last page, which no source here shows. Section 4 covers Back and the warm relaunch ([35] [36]) only; claims row 65 has the cold case as unknown, and section 9 doesn't list it. Add a sentence to "Back in a round" and a line to section 9, saying it can't be tried in five minutes. A follow-up like Back, not part of this change.

SHOULD-CONSIDER:

5. The fallback, as written, acts on every phone: after each launch and each return, the first tap puts the page in its own full screen, phones with the fix included. Back then ends that full screen first ([13]), and the menu switch can't be turned off. [8] #186 gives the test for a short page: `innerHeight < screen.height` while `(display-mode: fullscreen)` matches. Ask only then, in section 6 and `fallback.patch`; it also covers a launch that wasn't full screen (#181).
6. Phone check, before step 1: in the Chrome tab, find one animal (so the journal has something to carry over) and take a screenshot of a round. Step 3 then compares with a screenshot in the app; "at least as big as in the tab" can't be judged by eye.
7. `next-brief.md` says the change "does nothing to players who don't install". Not so, for the better: with `viewport-fit=cover`, Chrome lets a page in its own full screen draw under the camera ([34], `computeDisplayCutoutMode`), so today's menu switch in a tab puts the top row there, and the new padding fixes that. Reword it, and have the E2E cover a tab with a top inset.
8. Section 10 labels: [7], [9] and [34] carry the cited lines at 159.0.8154.80 too (saved copies checked). Say "159 and 160", since 159 is what most phones run. Section 3 says the reports cover Android 14 to 17; [8]'s entry says 10 to 17.
9. `.dockerignore` has `*.png`. Docker applies that to the context's root only (docs.docker.com/build/concepts/context: files "under subdirectories are still included"), so `public/icons/` ships. But these are the first PNGs under `public/`, and Docker isn't on this server, so the draft brief's "icons return 200 after the deploy" is the only check. Add a line to its Notes.

Decisions:

1. Fixed: section 7's opening (write the step down, force-stop Chrome, go on) and step 10 ("each step you wrote down"; the strip is brought back before the switch is tried). Draft brief copies section 7 with its opening.
2. Fixed: TWA cell and section 3's TWA paragraph, on [10]; user [8] added to the pick's cell. `claims.md` row 29.
3. Fixed, code and thread opened: section 4 Board gives both sizes, fix off (camera only, now measured by `scratch-check.mjs`: 360 and 275 px) and fix on (321 and 227); steps 3 and 10 note the band; dropping the bottom gap is named as the owner's call. `claims.md` row 52.
4. Fixed: section 4 "Back in a round" and section 9; a follow-up in the draft brief's Notes. `claims.md` row 65.
5. Fixed: the fallback asks only while `innerHeight < screen.height`, in section 6, the table and `fallback.patch` (typecheck and lint pass); the check now also shows that nothing happens while the page fills the screen. `claims.md` row 38.
6. Fixed: section 7's opening and step 3.
7. Fixed in the draft brief, with the E2E covering a tab with a top inset.
8. Fixed: labels of [7], [9], [34]. Section 3 now says Android 10 to 17: the thread has reports from 10 and 13 too.
9. Fixed: a line in the draft brief's Notes.

## Release

- Before the merge: nothing new on `origin/main`, so no rebase needed. Full Verification passes again (1-9; `run.sh` 47/47). Two Chromium source links first gave 503 (throttled), 200 on retry.
- PR #106 (https://github.com/kc0588615/phaser-june/pull/106), four `.md` files, so no CI. Merge commit `5113b11faecd2c2120c411f8a0972075ec0ad265`.
- `deploy critter-connect`: exit 0, last line `deploy critter-connect: live at https://critterconnect.org`. `deploy/check.sh` all OK, board drawn on live. Shipped PR #105 too.
- Smoke (Verification 10): `version.txt` = merge commit; `/` and `/explore/` 200; `/manifest.webmanifest` 404, as expected. For #105: `/api/clue-game/pool/` 200, birds 115-117 in it.
- Log: `/srv/critter-ai/agent-state/missions/cc-android-app/deploy.log`.

Result: done

## Decisions

- Baseline = what this mission depends on (scratch build, manifest probe, the brief's facts), not the code checks: the brief says a Markdown-only change doesn't need them.
- If Astra's research run ends in exit 5 (error), one retry next session, like Neon's; exit 4 (login) becomes a handoff item and the mission goes on with two. The brief only covers exit 3, and the general "don't retry" rule is for reviews; here three independent answers are the point.
- Each saved answer gets `chmod 000` until the comparison, so a later model can't read it by accident.
- Ranking counts `stuck` cases in two groups: A, B, C, F (every session, the player does nothing unusual) before D, E, G (the player's own swipe, back or outside link). Set before any answer existed, so it can't be fitted to one.
- S5 may split (S5b) rather than be rushed: one session over the brief's 8–10 is fine.

- **Pick: O3-fullscreen** (manifest, `display: fullscreen`), as all three models. **Fallback: O6** (the same app, asking for full screen again at the next tap). Why: `$S/research/claims.md`, Ranking. Astra and Neon named O4-fullscreen-sticky as fallback; rejected, because it hides the bars with the same Chrome class as O3, and the part that fixes the known fault is off for it by a second switch (claims 27, 29).
- The known fault, for the report: until Google's fix (`WebAppShortEdgesCutoutMode`, rollout begun by 2026-12-11) reaches a phone, returning from another app can leave a blank strip as high as the status bar (claims 6, 7, 17, 18). Phone check tests this first.
- O7, a page-side repair of that strip with no tap (claim 40), came from a source, not a model. Report mentions it only for "the strip is all that fails"; not in the change, since it rests on one developer's tablets.
- Where the three changes differ (claims 48-53): dark launch colour, no `color_scheme_dark` (Chrome doesn't read it), maskable icon = existing icon with corners filled, menu switch left alone for now, top and side insets on both screens **and the full-height journal**, no `apple-touch-icon`.
- The brief's fact on `theme-color` is wrong in effect: Next drops the light tag, live too (claim 55). Today's small bug, fixed by two `key`s; S5 decides whether the change carries it.
- The change carries the two `theme-color` keys (S5): with a manifest, the missing light tag would give light mode the manifest's dark bar colour, so today's small bug would become visible.
- One more file than the models listed (S5): How to play, with its tips open, reached 11 px under a 51 px camera inset. Change is 4 new + 7 changed files.
- Found in Chromium source (S5, claim 65): tapping the icon while the game is open doesn't load the globe, so the round stays. The phone check confirms it.
- The check compares with the live site (one page load per size, no writes) to show that the tab layout doesn't move.
- The report is 1,670 words against "about 1,500" (S6): Fable's fixes added about 200, trims took back about 80. Cutting more would drop an answer the brief asks for.
- Starting the implementation mission is the owner's call, so it's handoff item H45.

## Log

- 2026-12-14 05:54 UTC · Baseline: brief's facts hold; scratch build and serve work; manifest probe written, reports `no-manifest` locally and live. Port 3100 freed, `.next` removed.
- 2026-12-14 06:02 UTC · Architecture: research method, comparison rules and report outline written, no position on any option; shared prompt saved at `$S/research/prompt.md`, its code pointers spot-checked. Fixed Baseline's path for `autoRuleOut.ts`.
- 2026-12-14 06:09 UTC · Steps: S1–S6 and Verification written, with no position on any option; reviews recorded as skipped, by the brief. `run.sh` tried with a dummy patch (47 s, port freed, copy deleted); wrapper flags and exit codes checked, no model run.
- 2026-12-14 06:20 UTC · S1: Claude's answer saved, complete.
- 2026-12-14 06:34 UTC · S2: Astra's answer saved, complete.
- 2026-12-14 06:48 UTC · S3: Neon's answer saved, complete.
- 2026-12-14 06:55 UTC · S4: 64 claims judged against sources opened here (Chromium at both served release tags, Android 17, issue threads, docs; copies in `$S/sources/`), ranking written. No verdict empty; every cited link answers 200.
- 2026-12-14 07:11 UTC · S5: change built in a scratch copy (deleted after), `run.sh` 47/47, no manifest or install errors; report (1,553 words), two doc links, draft brief, `fallback.patch` (typecheck and lint pass). Verification 2, 3, 4, 6, 8 and 9 pass; 5 passed with today's patch.
- 2026-12-14 07:36 UTC · S6: Fable APPROVE_WITH_CHANGES, 9 items, all fixed. Full Verification passes: 1 (checked again after the commit), 2 (1,670 words), 3 (every link 200, none unopened or undated), 4, 5 (`run.sh` 47/47, no manifest or install errors), 6, 7, 8, 9. 10 belongs to the release.
- 2026-12-14 07:38 UTC · Release: Verification passes again; PR #106 merged (`5113b11f`), deployed, live smoke passes.

## Summary

**Recommendation:** make the game installable from Chrome's menu with a web app manifest, `display: fullscreen`. It gets its own icon, opens with no bars, and Chrome hides them again after each return. No store, account, key, service worker or upkeep. **Fallback:** the same app, plus a few lines that ask for full screen at the next tap while the page is shorter than the screen (`check/fallback.patch`).

**Report:** `docs/research/2026-12-13-android-app.md`. Claude, Astra and Neon all answered, and all three picked this.

**Size:** 4 new files (manifest, 3 icons) and 7 changed; 25 lines added, 9 removed.

**Unknown until tried on a phone:**
- whether the phone has Google's fix for the blank strip that can stay after switching apps;
- lock and unlock, and whether every launch is full screen;
- the real camera and bar heights. Google's fix takes back some of the board's gain (360 x 740: 265 px in the tab, 360 before the fix, 321 after), never below the tab;
- whether the journal carries over from Chrome, whether the icon keeps the round, and whether a round survives Android closing the app (probably not);
- whether the fallback clears the strip.

**Next:** draft brief `/srv/critter-ai/agent-state/missions/cc-android-app/next-brief.md`, not started (H45). It ends with the ten-step phone check.

**Fable's review:** APPROVE_WITH_CHANGES, 2 MUST-FIX, 2 MISSED, 5 SHOULD-CONSIDER; all nine fixed. The pick didn't change.

**Artifact:** `/srv/critter-ai/agent-state/missions/cc-android-app/check/` (patch, logs, `probe.txt`, `scratch-check.json`, screenshots): 47/47 checks in headless Chromium 145. Repeat: `bash /srv/critter-ai/agent-state/missions/cc-android-app/check/run.sh`. It can't show how a real phone's bars behave. Typecheck, lint and E2E weren't run on this branch (Markdown only).

**Released:** PR #106 merged (`5113b11f`) and deployed; the live smoke passes. The game itself is unchanged. No production content build needed.
