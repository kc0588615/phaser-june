# Playtest 2026-12-28: the quiet table and the picture panel (mission cc-picture-grid, S10)

Dev build (dev server on the VPS), branch `agent/cc-picture-grid`, headless Chrome over CDP with touch. A script picked each swipe from what the screen shows (question gems, shown answers, photos) and named nobody.

**Answer: both rounds play well from start to card.** The table is calm, the panel follows the moves, and the notes are easy to find. Two faults found and fixed. No console errors, no page scroll.

## Played

| Address | Size | Rule-out | Mystery | Result | Moves of 30 |
|---|---|---|---|---|---|
| `/explore/?chapter=turtles&seed=7`, round 1, to its review | 390x844 | Auto | African Spurred Tortoise | found | 19 |
| `/explore/?place=continent:africa&seed=7`, animal 1, to its card | 390x844 | by hand, photos dragged | Hairy Frog | found | 18 |
| The chapter's round again, after the fixes, 18 moves (stopped one move before the end) | 375x667 | Auto | the same | not finished | |

To repeat: `s10-play.mjs <base> <folder> chapter|africa [375x667]`. The script and the contact sheets are in the mission's state folder on the VPS (`scripts/`, `playtest/`).

## Judged

- **Is the table calm?** Yes. Dots recede, Yes stands out in green, and a ruled-out row steps back.
- **Does the panel show what just happened, or change too fast?** It changes once per move, when the board is still. Only a move that filled two questions changed it twice: South America's No, then 0.7 s later West Africa's Yes. Both could be seen, and the map kept both marks.
- **Is every picture told apart at its real size?** Not at first (fault 1). Now yes, at both sizes.
- **Do ring and stamp say enough without the count?** Yes. A nearly full ring reads as nearly full, and the panel gives the exact number.
- **Does a player find the notes?** Yes: the note's picture shows large, and its small copy lands beside the button. Only one or two fit in the row; the cut-off one shows that it scrolls.

## Fixed

1. **UX: "Fresh water: No" and "Grassland: No" were the same picture,** a hatched box with ✗. Seen in the chapter's round 1, move 15. The hatching now has a round window with the waves or tufts in it, as the category marks have.
2. **Bug: "Slide to rule out →" pointed at the mystery.** The one-time hint belongs on the first animal, but moved to the next one each time an animal was ruled out. After move 17 it stood on the only animal left, and following it loses the round. It is on `main` too. It now shows on the first animal or not at all.

Also, a caption now stands centred under its picture.

## Left as they are

3. **UX, small: the status line can be about something else than the picture.** Chapter, move 2: the giant tortoise note is up, and the line beside it says "Does it live in fresh water? Match more of its gems to find out." Both are true, but a player may read them as one. That line comes once per question. The owner can judge it on the phone.
4. **UX, small: two notes in this round, "grazer" and "feeds on ground", show the same paw.** They have no drawing yet, by the brief; the word tells them apart.
5. **Content: the Floreana Giant Tortoise has no photo,** so its card shows a turtle emoji. Known: its profile has none.
