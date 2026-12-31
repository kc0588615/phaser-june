---
mission: cc-continent-panel
project: critter-connect
branch: agent/cc-continent-panel
status: active
started: 2026-12-31 03:24 UTC
---

# Mission: cc-continent-panel: continent rounds get the turtle rounds' picture panel

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2026-12-31 ("yes, build the small changes, then start the mission"). The small changes (sideways swipe on the card's text; the taller round-end card, which folds the picture panel away at the end of a round) are already on `main`: keep them, on continents too.

### Owner's words (2026-12-31)
"plan a mission that applies the same changes we made about the pictures showing in the turtle deduction rounds to the continent rounds? so that the entire game shares the same gameplay ui?"

### Goal
Every round, chapter or continent, uses one gameplay screen: the picture panel on top, then the evidence grid, then the board.

### Must do
1. Continent rounds show the chapter's panel: picture, title, text, field-notes strip, the menu button on the picture, and only the moves left in the grid's corner. The old status row under the grid goes. At the end of a round the panel folds away as it does in a chapter. Status hints and the tapped animal (Rule out / Bring back) show in the panel, as in a chapter. Trail, score and hearts stay in the menu.
2. One layout: remove the panel-related `inChapter` forks in `AnimalGame.tsx` and the `main[data-panel]` keying in `globals.css`. Keep only the forks that are really about chapters (trail, how-to, the chapter's end).
3. Draw the 28 question tags that continent rounds deal and that have no picture today, in the current drawing style (list and counts below).
4. Field notes: replace the turtle-looking sign drawings with ones true of any animal with that sign (camouflage, giant tortoise, underwater breathing, flat body, strong bite). Draw about 20 more of the most common signs (count.txt), only where one drawing is true of every animal that has the sign. (The owner was offered this number and didn't change it.)
5. A sign without a drawing shows its words as a card in the picture's place, not a big category symbol.

### Rules
- A drawing is the same for every animal with that tag. It never shows the mystery or hints at it. Requests never tell what a player found.
- Each new drawing passes two fresh readers who name it without its words, and it stays distinct small and in grey (the test from cc-field-hud; vault `field-hud.md`, `calm-panel.md`).
- The turtle rounds look the same as now, apart from item 4 and 5's shared parts. `turtles.copy.json` is not reworded.
- WCAG 2.2 AA in light and dark. No database or content change. No new library.
- Known trade-off, accepted by the owner: at 375x667 the board goes from 368 to 326 px (gems 50 to 44 px), the same as a turtle round. At 390x844 it stays 390 px. Measure other sizes and update the e2e gem floors only where this explains the change.

### Facts (counted at 00c03894; 951eb379 changed no content)
- 122 continent rounds can be dealt, 488 questions. 167 (34%) have a picture today; the 28 tags cover the rest.
- Tags without a picture, by times dealt: young:few 34, habitat:savanna 34, diet:mixed 26, habitat:forest 25, habitat:shrubland 23, diet:insects 20, habitat:desert 15, covering:fur 15, lifespan:long 15, diet:plants 12, system:terrestrial 11, habitat:wetlands 10, covering:shell 10, covering:feathers 9, activity:day 8, diet:meat 8, trees:yes 8, birth:eggs 7, activity:any 7, young:many 6, young:one 4, activity:twilight 3, covering:armor 3, covering:skin 2, social:pairs 2, habitat:caves 2, habitat:rocky 1, social:alone 1.
- Every region asked has a map shape already.
- Count, sign list and a rough prototype diff (for reference, not to merge): `/srv/critter-ai/agent-state/reviews/2026-12-31-continent-panel/`. Earlier forest, savanna and wetlands drawings: `/srv/critter-ai/agent-state/missions/cc-field-hud/mockups/`.

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- E2E: the `panel` part also covers continent rounds; full suite once at the end. Then one `playtest` round per continent, phone size, light and dark.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-continent-panel/e2e-final/`, with screenshots of every new drawing on one page.
- Release as usual. Add a handoff item asking the owner to judge the drawings on their phone.

### Out of scope
New questions, rule or balance changes, the journal, the website.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-31, branch `agent/cc-continent-panel` `d1ab064b` = `origin/main` `951eb379` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-continent-panel`.

- `npm install` ran, no tracked file changed. No migration: the repo has none, and the mission writes nothing to the database. `.env.local` points at live `phaser_june` (read only here).
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 326 pass, 0 fail. Logs `$S/baseline-{typecheck,lint,test}.log`. Not run: `npm run build`, `npm run e2e:site` (CI runs both).
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`, seed 7: **3543/3544, exit 1**. The one failure: "requests never stopped after the end of board 2 reloaded (1 on their way)". Nothing in `notReached`, no console errors. `E2E_PARTS=requests` alone, same code: 119/119, exit 0. So every check has passed once, but not in one run. It is the same flake as in cc-picture-grid's baseline, and was there before this mission. Artifacts `$S/baseline-e2e/full/` and `$S/baseline-e2e/requests-rerun/` (`report.json`, screenshots, `run.log`).
- **E2E time** (38 min in all): chapter 271 s, panel 288 s, journal 301 s, card 381 s, requests 146 to 246 s, the rest is the game part. For a step, use `E2E_PARTS`. The parts never run side by side: 2 CPUs, timed loads, one `.next-e2e`.
- **Live before the change:** `version.txt` = `951eb379`, the same as `origin/main`, so the release ships only this mission.
- Disk 5.0 GB free (89% used).

Pointers for the design (facts, no conclusions):

- **Who has each sign:** `$S/holders.md` (made by `$S/holders.py` from `db/content/animals`): the 60 most common signs and the 28 question tags, each with every animal that has it. Check "true of every animal" there.
- **The five note drawings the brief names:** camouflage: 34 animals (frogs, birds, cats, sloths, pangolins, turtles). Strong bite: 13. Flat body: 6 (3 turtles, 2 salamanders, 1 toad). Underwater breathing: 5 (3 turtles, 2 salamanders). Giant tortoise: 3, all giant tortoises.
- **Two of the other five, not in the brief:** yellow legs is drawn as scaly legs under a shell's edge, and is also the Kori Bustard's and the Golden Poison Frog's. Webbed feet (18 animals) is also the Tiger's and the Giant Otter's.
- **`inChapter`:** `AnimalGame.tsx` 16 lines besides its definition (:154), `GuideCard.tsx:89` (pencil score), `AnimalSheets.tsx:259-275` (how-to). `main[data-panel]`: `globals.css:94,108-118`.
- **What reads the status row,** which goes: `AnimalGame.tsx:191,220,500,553`, `useCardCover.ts:10-40`; `scripts/e2e.mjs:1092-1108` (the "ux7 order" checks), `scripts/e2e/panel.mjs:104,470,491`, `scripts/e2e/card.mjs:280,633-638`. The gem floors: `scripts/e2e.mjs:1068`.
- **Board size, continent today and with the chapter's panel** (px, the size tables in `scripts/e2e/panel.mjs`: `PHONES` and `WINDOWS`, `CHAPTER_SIZES`): 390x844 390 and 390; 360x800 360 and 360; 375x667 368 and 326; 360x640 341 and 299; 320x720 320 and 320; 375x548 265 and 263. The rows go from 56 to 44 on the tall phones.
- **What only the status row used:** `StatusTicker`'s `pill` look and its `facts`, and the "N of 20 gems" hint on a question's tap (`AnimalGame.tsx:422`).
- **Docs that call the panel a chapter's:** `docs/CLUE_MATCH.md:12,17,18`, `docs/CONTENT_SOURCES.md:188`, `AGENTS.md:52`.
- **The prototype diff** was made before PR #119, which rewrote the round's end (`folded`, `endBox`), so its end-of-round part is out of date.
- **The drawing tests:** `/srv/critter-ai/vault/research/critter-connect/field-hud.md` and `calm-panel.md`.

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

- 2026-12-31 04:19 UTC: Baseline. Typecheck, lint and 326 unit tests pass; E2E 3543/3544, the one failure is the known `requests` flake (passes alone, 119/119).

## Summary
