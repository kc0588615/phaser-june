# Playtest 2027-01-01: a round of each animal group (mission cc-group-mode)

Dev build on the VPS, branch `agent/cc-group-mode` at `357189ae`, headless Chrome over CDP with touch. Each round began on the globe: the tab "Animal groups", the group's card, Play. A script picked each swipe from what the screen shows and named nobody. Every view was taken in light and dark, and all were looked at, the moves in light.

**Answer: the groups play like the continents.** No text speaks of a place, the questions tell the animals of one group apart, and the menu's "Back to the globe" opens the groups again. No page scrolls. No console errors. No fault of this mission found.

## Played

| Group, seed | Size | Mystery | Moves of 30 | Asked |
|---|---|---|---|---|
| Mammals, 3390286447 | 390x844 | Giant Otter, found | 15 | over 20 years, only meat, wetlands, South America |
| Birds, 618339195 | 390x844 | Tasmanian Native-hen, out of moves | 30 | rocky places, only plants, on land, East Africa |
| Amphibians, 107458610 | 320x640 | Darwin's Frog, found | 27 | lives in trees, fresh water, wetlands, Central Africa |

To repeat a round: `/explore/?group=<group>&seed=<seed>`. The script is `play-all.sh` with `play.mjs`, in the mission's state folder on the VPS (`scripts/`); logs and contact sheets are in `playtest/`. The bird round was played twice with the same seed, move for move the same.

## Judged

- **Do birds feel unfair?** No, but this round shows why they are harder. All four of the camera's answers were in with 9 moves left. But what told the last two birds apart, the Giant Coot's "Only plants?", came only with the last move. There were 2 witness notes all round. At 0 moves the grid did tell the two birds left apart, so a player who read it would have named the right one: a find. The script skips that question.
- **Do amphibians still ask "where, where, where"?** Less, but not never. Each of the two rounds seen asked one region. The first also asked fresh water and wetlands, the second fresh water and desert. Those are habitats, not places on the map, but they feel related.
- **Do amphibians come back soon?** Yes. Four of the first round's five frogs were on the second board too, with three other questions of four.

## Left as they are

1. **Content, small, older than this mission: Darwin's Frog says No to "Does it live in fresh water?" and Yes to "Does it live in wetlands (rivers, lakes, marshes)?"** in one round. Both follow the Red List: its system is "terrestrial", and its habitats include bogs and marshes. It is the only amphibian like this; seven mammals and birds are too. The amphibians' round asks both questions side by side, so it shows there. The words of one question could be made clearer.
2. **UX, small, older than this mission:** at 320 px "North America" is cut to "North Am…" in the list once the row says how many are found. The groups' names all fit.
3. At 320 px the grid shows initials for the names ("DRF"), and the one-time hint "Slide to rule out" lies over the first dot of its row. Both are the same on continents.
