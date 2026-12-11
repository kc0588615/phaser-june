# Playtest 2026-12-11: first play from the screen alone (mission cc-ux-polish, S13)

Dev build (dev copy `phaser_june_dev`), branch `agent/cc-ux-polish`, headless Chrome over CDP (`scripts/cdp.mjs`), `window.__cc`. Every run starts on a cleared profile, so the how-to shows. The path: globe at `/` → tap the first continent row (Africa) → **Play** → **Let's play** without reading → play by the status line until the first rule-out. A script picked the moves the way the line says: while it says "Match gems…", a move matching an unanswered question's gem; once a question is answered, one that clears that gem next to an animal still in; at "Compare…", it drags the photo of an animal whose shown answer differs from On camera. No seed (the globe's Play gives a random one), so each run is a different round.

Question: can a first-time player get from the globe to a first rule-out from what the screen tells them?

**Answer: yes, at all three sizes**, after the fix in finding 1. No console errors and no failed requests in any run; the globe never scrolls the page.

| Viewport | Auto rule-out | First rule-out | Moves |
|---|---|---|---|
| 390x844 (phone, touch) | on (default) | auto: Cheetah | 14 |
| 360x640 (phone, touch) | on | auto: Addax, Klipspringer, Hirola | 11 |
| 1280x800 (desktop, mouse) | off | drag: Chimpanzee | 10 |

Screenshots and the per-move log: `/srv/critter-ai/agent-state/missions/cc-ux-polish/playtest/` (`<viewport>-NN-<step>.png`, `log.json`), driver `…/cc-ux-polish/playtest.mjs`.

## What a new player sees

- **Globe.** "Pick a continent" over five rows, each with three animal emoji and a count (Africa 🦓🐘🦏 35 animals …); "Surprise me" is a quiet ghost button top right. Tapping Africa flies the globe there, outlines it, and shows a big green **Play**.
- **How-to.** Three numbered steps with the worked example in step 1, **Let's play** at the bottom, More tips closed.
- **Round start.** The top bar reads "Animal 1 of 5 / Africa / 30 moves left". The line: "📷 Which animal did the camera see? Match gems to fill the On camera row." The one-time "Slide to rule out →" shows on the first row. Column headers are questions ("In forests?", "Mainly by day?", "Over 20 years?").
- **Matching.** The pills fill in their gem's color ("11/20"). Events take the line as before ("🔍 The Okapi: 🌳 Does it live in forests? Yes.", witness notes with "Clue 1 of 3").
- **Compare.** Once a question is answered and an animal's answer to it shows, the line says "👀 Compare each column with On camera. Animals that don't match are ruled out for you." (Auto on) or "… No match? Drag its photo right to rule it out." (Auto off). With Auto on, the mismatched animal's photo gets the red cross and its row drops to the bottom of the grid; with it off, the drag works and the line says "You ruled out the Chimpanzee. It will wander off the board, or clear a gem next to its card to release it now."

## Findings

1. **Bug, fixed.** At 360x640 the how-to sheet ran past the bottom of the screen: **Let's play** was off-screen and the body didn't scroll, so a player on a small phone couldn't start without hunting for it. Cause: S10 moved `overflow-y-auto` from the sheet to its body, and a grid item without overflow has its content height as its minimum, which beats `max-h-full`. Fix: `min-h-0` on the sheet (`AnimalSheets.tsx`). The E2E gains `ux1 how-to: at 360x640 the sheet fits the screen, "Let's play" in view (its body scrolls instead) and More tips closed`, which failed first (1418/1419) and passes now (1419/1419). Evidence: `360x640-03-howto.png` (after).
2. **UX, open (by design).** The scout hint ("🔍 Now match that question's gems next to an animal's photo…") never showed in these three runs. Ordinary matching scouts animals before any question is answered, so by the time the first question is answered some animal's answer to it already shows, and the stage goes straight from match to compare. The "🔍 The X: … Yes." event lines teach scouting by example in the meantime, and the e2e's steered run (seed 7) shows the scout stage. Left as designed: stages only move forward and read what the grid shows.
3. **UX, open (by design).** The witness intro ("See the glowing purple gem?…") showed only at 1280x800 in an earlier run. When a first move happens to match next to a witness gem, the note itself arrives first and the intro is skipped, as designed (a note marks it done). The note shows in the line with "Clue 1 of N" and the "N notes" count in the On camera cell.
4. **Copy, open.** A long witness note scrolls through the two-line status line, so a screenshot can catch it mid-sentence ("getting most of its water from its food. (rarely drinks) Fits 3 of 5."). It was like this before this mission.
5. **Copy, open.** "Southern Africa?" hyphenates as "South-/ern Africa?" in the 4-column header at 390 and 1280 px. It fits the two-line check and keeps its meaning, which the brief allows; a shorter label would need its own content decision.
6. **Note.** The dev build's Next badge sits over the board's bottom-left gem. Dev only.

## Still needs real players

A script can show that the screen says each step; whether a kid reads it doesn't follow. Ask after the first answer: "What does the line under the grid want you to do?" After the first auto rule-out: "Why did that photo get a red cross?"

## Repro

- Server: the plan's (P) block (`next dev -p 3102`, dev copy). Driver: `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox node playtest.mjs "$PWD" http://localhost:3102 <out-dir>` from the mission state folder.
- By hand: a fresh profile at 360x640, `/`, tap Africa, Play: **Let's play** shows at the bottom of the sheet.
