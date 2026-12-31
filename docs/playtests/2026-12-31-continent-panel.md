# Playtest 2026-12-31: every round has the picture panel (mission cc-continent-panel)

Dev build (dev server on the VPS), branch `agent/cc-continent-panel`, headless Chrome over CDP with touch. A script picked each swipe from what the screen shows (question gems, shown answers, photos) and named nobody. Every view was taken in light and dark, and all were looked at.

**Answer: all five continents play well from the first move to the next round.** The panel shows what each move brought, the drawings read at a glance, and nothing scrolls or overlaps. Two small faults found and fixed; both were in the turtle rounds too. No console errors.

Every drawing on one page: [2026-12-31-continent-panel-drawings.png](2026-12-31-continent-panel-drawings.png).

## Played

One round each, seed 7, Auto rule-out on, to the round-end card and on to the next round's start.

| Continent | Size | Mystery | Result | Moves of 30 |
|---|---|---|---|---|
| Africa | 390x844 | Hairy Frog | found | 18 |
| Asia | 390x844 | Big-headed Turtle | found | 24 |
| North America | 390x844 | Blanding's Turtle | found | 21 |
| Oceania | 375x667 | Pig-nosed Turtle | found | 20 |
| South America | 375x667 | Darwin Frog | found | 25 |

To repeat: `play-all.sh africa asia north-america oceania south-america`. It, `play.mjs` and the contact sheets are in the mission's state folder on the VPS (`scripts/`, `playtest/`).

## Judged

- **Does the panel tell what just happened?** Yes. It changes once per move, when the board is still: the question that grew, an answer with its stamp, a new note, or the animal ruled out. At the end it folds away, and the next round starts clean.
- **Does a player miss the clue sentences that used to take turns under the grid?** Not in these rounds. The answer is in the panel and in the grid's head, and the notes are in the strip, each with its word. The full sentences are one tap away, behind the notes button.
- **Is the board big enough at 375x667?** Yes. Gems are 44 px and every swipe landed. It is the turtle rounds' size.
- **Do the words cards read well beside the drawings?** Yes. "egg guarding" or "father carries young" in the picture's place reads faster than the old category mark. They look plainer than a drawing, so a drawn note stands out more.

## Fixed

1. **UX: after the player had scrolled the notes strip, each new note came in cut at its start** ("bbed feet"). Seen in North America from move 6 to the end. The strip now goes back to its start when a note comes.
2. **UX: "Slide to rule out" came back in the middle of the round,** when the first animal's row moved down (Asia, move 10; also North America, Oceania and South America). It could be read as advice to rule that animal out, and in all four it was the mystery. It now plays once and is gone.

Both have a check in the E2E's `panel` part, which failed on the old code.

## Left as they are

3. **UX, small: "Match gems to fill a question's ring" stays for many moves** until the first answer comes, then "Animals whose shown answer doesn't match are ruled out for you". Both are true, but a player who knows the game reads them often.
4. **UX, small: a very long question scrolls in the status line** ("Does it eat both plants and animals (and not mostly bugs or other small animals without backbones)?"), three lines at a time on a tall phone and two on a short one. Its short name stands above it.
5. **Visual, older than this mission: the gem for "Over 10 young" says "x10", and its "0" runs off the leaf.** Here the digits come from the emoji font, which is wide. A phone may draw it narrower.
6. **UX, small, known: the status line can be about something else than the picture,** as when an answer for one animal comes while another question's ring is up.
