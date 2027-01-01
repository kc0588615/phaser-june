# Playtest 2026-12-31: a group asks other questions when it comes back (mission cc-question-variety)

Dev build on the VPS, branch `agent/cc-question-variety`, headless Chrome over CDP with touch. The pool was the one the next content build makes, so Livingstone's Flying Fox and the Hispaniolan Solenodon have their countries. A script picked each swipe from what the screen shows and named nobody. Every view was taken in light and dark, and all were looked at.

**Answer: the new questions play like the old ones.** Each was asked, answered and ruled animals out, its picture reads at a glance, and nothing scrolls or overlaps. One wording fault found and fixed. No console errors.

The eight new drawings on one page: [2026-12-31-question-variety-drawings.png](2026-12-31-question-variety-drawings.png).

## Played

One round each, to the round-end card and on to the next round's start. All seven were found. **Bold**: never asked on a continent before.

| Place, seed | Size | Mystery | Moves of 30 | Asked |
|---|---|---|---|---|
| Africa, 13 | 390x844 | Grévy's Zebra (with Livingstone's Flying Fox) | 26 | over 300 kg, West Africa, **mainly at night**, shrubland |
| Asia, 16 | 390x844 | Tiger | 21 | 30–300 kg, **coasts & sea**, plants & animals, Southeast Asia |
| North America, 336 | 390x844 | Giant Anteater (with the Hispaniolan Solenodon) | 15 | 2–30 kg, **Caribbean**, **mainly at night**, wetlands |
| Oceania, 108 | 375x667 | Northern Hairy-nosed Wombat | 23 | **5–20 years**, **has spines**, lives in trees, grassland |
| South America, 10 | 375x667 | Southern Tamandua | 21 | **5–20 years**, lives alone, **lives in groups**, savanna |
| Surprise me, 97 | 390x844 | Western Long-beaked Echidna | 23 | **has scales**, **gives birth**, Central Africa, shrubland |
| Surprise me, 7 | 375x667 | Blanding's Turtle | 12 | mostly bugs, North Africa, **sea**, grassland |

To repeat: `play-all.sh`. It, `play.mjs`, `play-seeds.mjs` (finds the seeds) and the contact sheets are in the mission's state folder on the VPS (`scripts/`, `playtest/`).

## Are the answers right?

A question that was never asked can show a wrong record for the first time. So every animal's answer to the nine newly asked questions was compared with its own page: in the seven rounds, and then in every group of every place that can ask one (`new-answers.mjs`). No record is wrong. One question was worded wrongly, and three answers can be argued about:

## Fixed

1. **Copy: "Does it live 5 to 20 years?" got a No from animals whose page says they do.** The Jaguar's says "Wild jaguars live 11 to 12 years; in zoos some reach 28"; the Tiger's and Grévy's Zebra's are alike. The record is the longest known age, and the question didn't say so. It is now "Did the oldest one known live 5 to 20 years?". The short form in the field guide says it too: "Oldest known lived 5 to 20 years?".

## Left as they are

2. **Content, small: "Does it live in the Caribbean islands?" is No for the Pygmy Three-toed Sloth,** which lives on a small island of Panama, in the Caribbean Sea. The question means the island countries, and its map outlines only those. The sloth's page says "off the coast of Panama". It stands beside the Solenodon in every North American group that can ask this.
3. **Content, small, older than this mission: "Does it live along coasts or in the sea?" is No for the Jaguar and the Spiny Softshell Turtle,** though their pages say they live partly in brackish water, "as in estuaries, coastal lagoons or mangroves". The answer follows the Red List's habitats, which count mangroves as forest. Only "Surprise me" can put them beside that question.
4. **Balance, small: two questions of a round can be near opposites,** as "Lives alone?" and "Lives in groups?" (South America, seed 10). They still tell the five apart. In 500 games a place it is most common in Oceania and South America (15 in 100, mostly two diet questions), and about 4 in 100 or fewer elsewhere.
5. The small remarks of [the last playtest](2026-12-31-continent-panel.md) still hold: long questions scroll in the status line, and the "x10" gem's digits run wide here.
