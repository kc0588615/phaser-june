# Playtest 2026-12-30: the animal page, the journal and the draggable card (mission cc-animal-page, step 15)

Dev build (dev server on the VPS), branch `agent/cc-animal-page`, headless Chrome over CDP with real touch events. Played one step at a time, looking at the pictures between steps. The swaps went by what the screen shows, never by the hidden answer; only the last round was lost on purpose.

**Answer: the three parts play well, and no fault was found, so nothing was changed.** No console error, no failed request. The gem board was the same before and after the drags.

## Played

| Address | Size | Rule-out | Mystery | Result |
|---|---|---|---|---|
| `/explore/?chapter=turtles&seed=7`, round 1, to its review and into round 2 | 390x844, a look at 375x548 | Auto | African Spurred Tortoise | named, 19 moves of 30 |
| `/explore/?place=continent:africa&seed=7`, animal 1 | 390x844, a look at 375x548 | by hand, on the card | Hairy Frog | named, 18 moves of 30 |
| The same, animal 2 | 390x844 | | Pale Chanting-goshawk | lost on purpose, a wrong name after 2 moves |
| The chapter's round 1 dealt again, for the journal only | 390x844, a look at 375x548 | | | not played |

The card: opened by a hold on a row and on a board tile; dragged to the grid by its handle; a guess pencilled in the grid and one on the card; another animal's row tapped; dragged back up by the name; swiped to the next animal; flicked down twice to close; opened again. The journal: opened in the turtles' round 2 (both views), in Africa's animal 2 (family tree), after it (world regions), and in the round dealt again (both views).

To repeat, with a dev server on port 3100: `node $S/scripts/s15-play.mjs replay http://localhost:3100 <folder> 390x844 $S/playtest/steps/*.js` from the repo root, `$S` being the mission's state folder on the VPS; its `playtest/` has the pictures too. Repeated once: the same rounds, moves and results.

## Judged

- **Is the card easy to read at full screen?** Yes. All four questions of a turtle show without scrolling, each with its signs under it. On the 375x548 phone the first question shows whole.
- **Does the drag do what a player expects?** Yes, with this made-up finger. It came back at the stop it was left at. How it feels under a real one is for the owner's phone.
- **Does the card give an answer away?** No. Africa's round asks about feathers, and its cards leave out class and order. The signs help a reader work it out ("big rivers" under "Lives in fresh water?"), as they should.
- **Does the page after a round answer "what did I gain?"** Yes. "+1" stands beside each count on both finds and nowhere after the loss. All 25 and 23 notes open from one button.
- **Does the journal stay quiet during a round?** Yes. With all five turtles known and two regions asked, they stand under "On this board", the tortoise's page leaves out its family, region, countries, map, size, links and notes, and one line says the rest comes back.

## Left as they are

Matters of taste or older than this mission; for the owner.

1. **UX, small: a sideways swipe on the card's words does nothing.** Only the title and photo rows change the animal, as before. At full screen the words are most of the card, so a player may try it there. The arrows, the numbers and the photo all work.
2. **UX, small: on a 375x548 phone the card's lower stop shows little more than the photo.** The questions need a scroll or the full screen. The grid above it is what that stop is for.
3. **UX, small, on `main` too: the Hairy Frog's range is hard to see on the map.** It is a thin strip on the coast. Ranges under 200,000 km² get a ring, and this one has none.
4. **Looks, on `main` too: the journal's rows scroll right up against the progress bar,** without a gap.
5. **Content, known: the Floreana Giant Tortoise has no photo,** so its card and tile show a turtle emoji.
