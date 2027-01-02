# Critter Connect

A learning game about real animals: pick a place or an animal group on the globe, then find which of five animals on the board is the mystery animal by matching gems to answer questions about it and ruling out the look-alikes.

## Language

### Rounds

**Trail**:
A run of 5 rounds from one place or one animal group, with 3 hearts. It ends after the fifth round or the third lost round.
_Avoid_: level, campaign, session

**Heart**:
One of a trail's 3 lives; each lost round costs one.
_Avoid_: life, strike

**Round**:
One mystery animal to find, from the first move until it is found, escapes, or the moves run out.
_Avoid_: level, case, puzzle

**Mystery animal**:
The animal the round secretly picked from the suspects; the player must find it. Players see it as "the one caught on camera" (its answers stand at the top of the grid's columns), never as a sixth animal: playtesters read "Mystery" as one.
_Avoid_: answer, target

**Suspect**:
One of the 5 animals pinned on the board as photo cards (a polaroid on a red pin, plan 046); the mystery animal is one of them. Players see them as "the animals".
_Avoid_: candidate, option

**Look-alike**:
A suspect that isn't the mystery animal, picked for sharing many traits with the others (closest relatives first).

**Place**:
A continent picked on the globe; every suspect in a round lives there. With no place and no animal group picked ("Surprise me"), animals come from the whole world.
_Avoid_: location, site, country

**Animal group**:
Mammals, Birds, Amphibians or Turtles, picked on the globe's second tab. Every suspect in a round of Mammals, Birds or Amphibians is of that group, from the whole world, and the player knows it, so the class is no secret there. Turtles has no rounds of its own: it opens its chapter. The journal's averages sort every round by animal group too, its mystery animal's, however it was played; those four are the classes, with Reptiles for Turtles.
_Avoid_: category (that's a question's), class, family, team

**Region**:
A part of a continent, such as Eastern Africa or Southern Asia, that range questions ask about.
_Avoid_: subregion, zone

**Chapter**:
A set of related animals learned in one sitting: rounds on fixed boards, each with a primer before it and a chapter review after it, then the final match. No hearts, score or streak. The first is Turtles and tortoises: 11 animals in 3 rounds.
_Avoid_: group, level, unit

**Primer**:
The screen before a chapter's board: its five animals, each with its photo and signature. It never hints which one is the mystery animal.
_Avoid_: intro, briefing, tutorial

**Signature**:
An animal's one difference from the others in its chapter, the same line in the primer, the chapter review and the final match. The code calls it a trait in the match.
_Avoid_: fact, hint, clue

**Twins**:
Two animals too alike for one board, such as the Floreana and Pinta tortoises. One plays; the other is met beside it in the primer and the chapter review.

**Chapter review**:
What follows each round of a chapter, won or lost: the mystery animal beside its closest look-alike, the clue grid, the mystery's card (its traits in all five question categories, the asked ones marked, and one or two notes), then the round's other animals, each with its signature and what it is easy to confuse with. All of them open again any time on the chapter's home (`/review/`), without a mystery or its card.
_Avoid_: summary, test, exam

**Clue grid**:
The table in a chapter review that compares the board's five animals: a row each, the mystery first. It has two views: the board's four questions, and up to four traits the board didn't ask about that tell the five apart. Tapping a column opens its question in full, with its sources.
_Avoid_: evidence grid (that's the board's), chart, matrix

**No record**:
Neither yes nor no: no cited page shows the animal's answer. The clue grid shows it with a mark and a word of its own, and the mystery's card in words; it never means no.
_Avoid_: no, unknown, blank

**Met**:
Shown to the player in a chapter review, found or not. The journal lists a met animal beside the finds, marked as met, and no count includes it. On the device only.
_Avoid_: found, seen, unlocked

**Final match**:
A chapter's last part: give every animal its signature, one screen at a time. A screen is handed in when full, and mistakes show only at the end. It can be taken again any time, shuffled, without replaying rounds.
_Avoid_: quiz, test, exam

**Badge**:
What a final match earns by how many are right in that one attempt: bronze, silver or gold (7, 9 or all 11 turtles). The best one is kept, on the device only.
_Avoid_: medal, trophy, achievement

### The board

**Move**:
A swap of two neighboring gems that makes a match. A round allows a limited number of moves; cascades are free.
_Avoid_: turn

**Clue gem**:
One of the 4 gem shapes that each carry one of the round's questions, shown by its face. Which shape carries which question changes every round; a shape or color never stands for a kind of trait.
_Avoid_: category gem, evidence gem

**Face**:
The picture on a clue gem (and on its question in the grid) that says which question it fills: one emoji (a sun for "Out in the day?"), two drawn as one (a tree and grass for savanna), or letters (XS, 10). It shows the same subject as the question's drawing in the panel.
_Avoid_: icon, glyph

**Pebble**:
A plain grey gem that matches but asks nothing.
_Avoid_: blocker, filler

**Witness gem**:
A rare purple gem, collected by a match next to it, that gives a witness note. Every starting board holds at least one, on an unpinned cell.
_Avoid_: note gem

**Toy**:
A special gem a big match leaves on the board: a line gem (4 in a line) clears its row or column, a blast gem (an L or T) the gems around it, a color gem (5 in a line) every gem of one color. Matching a toy sets it off.
_Avoid_: power-up, booster, bomb, special

### Reasoning

**Question**:
One of a round's 4 yes/no questions about the mystery animal's traits. Matching 20 of its clue gem answers it; together the 4 tell every suspect apart. The same five animals can be asked other questions another time: a round draws its 4 from the group's equally good sets of questions, those few groups can be asked likelier. A chapter's questions are fixed.
_Avoid_: clue, order

**Answer**:
The reply to a question: yes or no. The mystery animal's answers fill in as questions complete; an answer rules nothing out by itself: the player does, or Auto rule-out (on by default) does when a suspect's shown answer differs from the camera's.
_Avoid_: clue, result

**Trait**:
A recorded fact about an animal that questions can ask about, such as size, diet or the regions it lives in.
_Avoid_: tag

**Field guide**:
A suspect's own card while the round plays: a section for each question category (Body, Habits, Habitat, Range, Life cycle), those with a question first, each with the suspect's answers, then its traits and signs as short labels, all at once. It leaves out what would answer the round's four questions, but never a sign. Opened by holding the animal's photo; on a phone it has stops. It goes when the round stops.
_Avoid_: profile, card, dossier

**Stop**:
A place where the field guide stands on a phone: over the whole screen, or under the grid with the grid in view. The player drags it, flicks it or uses its grid button; past the lower stop it closes. A small phone on its side has no room for the lower one. It opens over the whole screen in each new round, and otherwise where the player left it. Beside the grid (wide screens) it has one place and no stops. The round-end card has two of its own: under the mystery's row, where it opens, and under the whole grid.
_Avoid_: snap point, position, mode

**Sign**:
A short phrase from a suspect's field guide about something it does or has (digging claws, raids termite mounds), shown as a label in the section of the category it helps answer. Evidence to weigh, never a question's answer in other words, and never hidden.
_Avoid_: tag, hint

**Category mark**:
The small icon and word for one of the five question categories (an eye for Body, a paw for Habits, a mountain for Habitat, a pin for Range, a baby for Life cycle). The same mark sits on a question in the grid, the field guide's section for that category and witness notes, linking a question to the signs that bear on it. Not the face, which names one question.
_Avoid_: category icon, badge

**Scout**:
Showing a suspect's own answer to a question by clearing that question's clue gem next to its tile. Until scouted, a suspect's answers are hidden (a small dot). A line or blast gem whose clear reaches the tile also scouts its own color there (rules 047-1).
_Avoid_: reveal, inspect

**Pencil mark**:
The player's own guess written in a hidden answer (yes or no). Once that answer is scouted, the grid shows the guess right or wrong, and a right one fills part of its category dot; a right name scores the pencil marks (the pencil bonus).
_Avoid_: note, call

**Witness note**:
One of the mystery animal's signs in its standard sentence, with its sign chip (and any narrower chips a suspect's guide shows instead, joined by "or") and how many of the suspects' field guides hold it. It fits 2 to 4 suspects, so it narrows but never solves; the mystery's own hand-written notes show in full on the round-end card.
_Avoid_: field note, clue, fun note, hint

**Rule out**:
The player's mark on a suspect they believe isn't the mystery animal. Free, and undone the same way until the suspect is released; undoing it stops its wander.
_Avoid_: cross out, eliminate

**Release**:
A ruled-out suspect leaving the board because a gem next to it was cleared, or because it wandered off the edge. Only ruled-out suspects can be released. A release by the player's own match leaves a line gem in its place.
_Avoid_: remove, clear

**Wander**:
A ruled-out suspect stepping one cell toward the edge after each move, the way it travels (fliers up, diggers and swimmers down, walkers to the nearer side); stepping off the edge releases it.
_Avoid_: drift, roam

**Escape**:
Releasing the mystery animal, by a clear or by its wander: the round is lost.

**Find**:
Releasing every look-alike, so the last suspect left is the mystery animal, or naming it right: the round is won.
_Avoid_: solve, catch, guess

**Name it**:
The player's one try per round to say which suspect is the mystery animal ("It's this one!" in its field guide), any time, even out of moves. Right is a find worth one star, two with a Sharp eye (a big pencil bonus with no pencil wrong); wrong loses the round.
_Avoid_: guess (that's a pencil mark), call, accuse

**Out of moves**:
The moves ran out with more than one suspect left. The player may still name the animal (a right name is a find); otherwise the round is lost.
_Avoid_: forced guess, timeout

### Rewards and records

**Star**:
A round's rating: one for a find, more for finding with moves to spare.

**Streak**:
Finds in a row; a lost round ends it.

**Animal page**:
Everything the records say about one animal, in the same order everywhere: photo, name and status, links, the player's record, classification, where it lives, body and life, field notes and sources. The round-end card and the journal both show it. In the journal, the page of an animal on the running round's board leaves out what would answer that round, until the round ends.
_Avoid_: profile, card, entry, dossier

**Journal**:
The player's record of the animals they've found or named, kept on the device only. It opens on an overview by family tree or by world region, with how many animals of each group are found; an animal opens its page. One not found yet is a "?" that says nothing about it.
_Avoid_: collection, log, album

**Category dot**:
One of five small dots, one for each question category, that fill with the player's right pencil marks as they are scouted: two fill a dot. A right one on a full dot, or never scouted, fills nothing; a wrong one takes nothing away. They carry on from round to round, on the device only, and give no points. Each has a color of its own and its category's icon.
_Avoid_: badge, gem, point, pendant

**Full set**:
All five category dots full at once. It is counted in the journal, and the dots start again.
_Avoid_: level, streak, collection

**Counted round**:
A round that ended, found or lost, kept on the device for the averages. Each deal counts once, the first time it ends: a reload, a second tab or a replay adds nothing. A round left before its end isn't counted.
_Avoid_: game, attempt, session

**Moves per find**:
The moves of the rounds found, averaged; a lost round counts as played ("12 of 15") but never in the moves. The journal gives it for all rounds, per continent and per animal group, and the globe's card for the rounds played from it: a continent's, an animal group's, or for Turtles the chapter's. A "Surprise me" round and an animal group's count for no continent, a chapter's round for its animal group only. So the journal's "Birds" can be higher than the Birds card's: it also counts birds met on a continent or in "Surprise me".
_Avoid_: average score, best moves (that's one animal's record)

**World region**:
One of the six large parts of the world the journal sorts animals by, such as "Africa south of the Sahara", with the scientists' name (its realm, Afrotropical) small beside it. An animal that lives in two counts in both. Not a region, which is a part of a continent that questions ask about.
_Avoid_: zone, biome, continent

**Traced range**:
An animal's range traced from a picture of its map, for animals IUCN publishes no range polygons for (birds): the map on its Red List page, or BirdLife's DataZone map where that one can't be traced. Players see it credited as "Range traced from the IUCN Red List map", with that map's own citation, under the range map on the animal's page; otherwise it plays like any range. All 39 traced birds carry that credit, by the owner's decision also the three traced from DataZone's map (Sage Grouse, Kori Bustard, Great Slaty Woodpecker). A "Range traced from the BirdLife DataZone map" credit stays possible; no animal uses it today.
_Avoid_: drawn range, estimated range

**Source**:
Where a trait's or witness note's fact comes from, such as the IUCN Red List or Animal Diversity Web. Players see sources on an animal's page: each trait and field note ends in a source number that opens the full citation under Sources. A chapter's primer, reviews, home and final match each end in a closed list of the photo credits and the pages their lines rest on; a column of the clue grid opens a sheet with the pages behind its answers.
_Avoid_: citation, reference
