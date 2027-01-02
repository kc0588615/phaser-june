# Playtest 2027-01-02: category dots and dragging guesses (mission cc-guess-dots)

Dev build on the VPS, branch `agent/cc-guess-dots` at `1092e510`, headless Chrome over CDP with real touches. A script read the five field guides, guessed from their words (so some guesses are wrong), by drags where two or more answers in a line were the same and by taps for the rest, then swiped so that guesses got scouted. Key views were taken in light and dark and looked at.

**Answer: both work, and stay out of the board's way.** No page scrolls. No console errors. No fault of this mission found.

## Played

| Round, seed | Size | Mystery | Moves of 30 | Guesses right | Dots filled |
|---|---|---|---|---|---|
| Africa, 20270102, dots planted one step short of a full set | 390x844 | De Winton's Golden Mole, found | 20 | 11 of 18 | Habits +2, Habitat +2, Range +1, full set number 1 |
| Turtle chapter, round 1, 20270103 | 360x640 | Yangtze Giant Softshell Turtle, out of moves | 30 | 13 of 17 | Body +2, Habitat +2, Range +2 |

To repeat: `/explore/?place=continent:africa&seed=20270102` and `/explore/?chapter=turtles&seed=20270103`. The script is `play.mjs` in the mission's state folder on the VPS (`scripts/`); pictures and logs are in `playtest/`.

## Judged

- **Does the drag start when meant, and never else?** Yes here: 7 drags over 19 answers lit exactly those, and 16 single answers went by taps. Only a real phone can settle it.
- **Is the bar easy to reach?** Yes: big buttons just above the questions, close to the cells. While open it hides the notes button, the Rule out button and, at 360x640, the end of the status line. It goes with the next tap, so nothing was missed.
- **Are the dots seen without pulling the eye from the board?** Yes. They are small, and change only as a guess is scouted.
- **Is it clear why a right guess didn't count?** On the card, yes: one line says it under the dots. During the round nothing says that a dot is already full; the "You called it!" comes all the same.
- **Is a full set a joy or in the way?** A small joy: it stands full beside the sparkle, then starts again, and the board never waits.

## Left as they are

1. **UX, small:** after a full set, the card can show "+2" under a half-full dot, since one of the two finished the set. The line "Full set number 1!" beside it explains it.
2. **Speed:** a player who guesses nearly every answer fills two or three dots a round. The owner judges whether that is right (handoff item at the release).
