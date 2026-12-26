# Playtest 2026-12-26: the turtle chapter (mission cc-turtle-badge, S14)

Dev build (dev copy `phaser_june_dev`), branch `agent/cc-turtle-badge`, headless Chrome over CDP. Draft words: Gemini rewrites them later (S16), so this judges layout, photos, flow and rules, not wording.

**Answer: it plays from primer to badge, and all three rounds can be won by swiping.** Three layout faults found and fixed; one length problem goes to Gemini's step. No console errors.

## Played with swipes

A script picked each swipe by the status line's advice (open questions' gems first, then those that show an animal's own answer) and named nobody. Auto rule-out on, 390x844, touch.

| Seed, round | Mystery | Result | Moves of 30 | Questions answered | Animals' answers shown |
|---|---|---|---|---|---|
| 7, round 1 | African Spurred Tortoise | found | 18 | 3 of 4 | 20 of 20 |
| 7, round 2 | Blanding's Turtle | found | 19 | 3 of 4 | 20 of 20 |
| 7, round 3 | Spiny Softshell Turtle | found | 21 | 4 of 4 | 20 of 20 |
| 12, round 1 | Yangtze Giant Softshell Turtle | found | 21 | 4 of 4 | 20 of 20 |

Every answer shown is the one in the design's table (plan, Fairness). Each round was opened at its own saved step, not after the one before; the E2E plays the run in one go.

## Looked at

Twenty-nine screens at 390x844 and 1280x800, light and dark: primers, boards, menu, how to play, out of moves, both round ends, reviews (round 1 with and without Floreana as the mystery), the home with no badge, each level and everything open, both match screens empty, part-filled and full, results of 6, 9 and 11, the notice, the journal. No cut or overlapping text, nothing past the side.

Keyboard, at 320x568, 640x400 (1280x800 at 200% zoom) and 844x390: every stop on primer, review, home, match and result has the focus ring, in full view and never under the fixed footer. The match says a picked trait by a thick edge and a hand, a placed one by number and tick, so not by colour alone. The chapter's own screens have no motion. Contrast and target size: axe and the 44 px check, in the E2E.

## Findings

1. **UX, fixed.** Primer 1 on a full-height phone (390x844): the fold fell in the gap above the last card, so the fifth animal was out of sight and nothing said there was more. The twins' tall frame now comes last: the other four show at once, and its cut edge invites a scroll (`chapters.ts`).
2. **UX, fixed.** In a tall card the photo stretched with the text and lost its sides: the Spurred Tortoise its face, the Softshell its nose. The photo keeps its shape now (`ChapterCard.tsx`).
3. **UX, fixed.** On a wide screen the match's photos were strips 176x72, without the Yangtze's head. They are 96 px high there now; all traits still fit at 1280x800 without scrolling (`FinalMatch.tsx`).
4. **Copy, for S16.** A primer should read in about 10 seconds. Its five or six trait lines alone are 39 to 44 words, about 13 s at 200 words a minute; with names, title and intro 21 to 24 s. Shorter traits and a shorter intro would do it.
5. **Copy, for S16.** The home says "Study the turtles" twice, in its first line and as the heading below.
6. **UX, open (by design).** On a phone the lost round's line ("Not this time…") starts under the round-end card's fold, as in the continent game. "Wrong animal" and **See the review** are in view.

## Still needs a real player

Whether 10 seconds is enough to want to start, whether the review helps in the match, and how it feels under a thumb: the owner's phone check after the release.

## Repro

- `NEXT_DIST_DIR=.next-e2e npx next dev -p 3100`, then from `/srv/critter-ai/agent-state/missions/cc-turtle-badge/scripts/`, each with the repo's path: `shots.mjs [name …]`, `s14-play.mjs <seed> [round …]`, `s14-focus.mjs`.
- By hand: `/explore/?chapter=turtles&seed=7`; `/review/?chapter=turtles`.
