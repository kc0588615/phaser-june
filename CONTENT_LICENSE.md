# Licences: code and content

## Code

The code is MIT: see [`LICENSE`](LICENSE). The fonts under `public/fonts/` keep the licence in their own `OFL.txt`.

## Game content (`db/content/`)

The licensor is Haunted Pavement LLC. The licence is set per item, by its source, because Creative Commons share-alike licences require adaptations to keep the same licence, so one licence can't cover the whole folder.

How to tell an item's source: every trait, clue and fact in a profile (`db/content/animals/*.json`) has a `source` field, a `key` of [`db/content/sources.json`](db/content/sources.json), which names where its facts come from. Its page is its `url`, else the profile's `sources[<key>]`. Where one licence covers all of a source's pages, `sources.json` records it in that source's `license`.

| Items | Licence |
|---|---|
| Everything in `db/content/` that no row below covers | CC BY-NC-SA 4.0, https://creativecommons.org/licenses/by-nc-sa/4.0/ |
| Items sourced `adw` (Animal Diversity Web, CC BY-NC-SA 3.0, which allows a later version: https://creativecommons.org/licenses/by-nc-sa/3.0/) | CC BY-NC-SA 4.0 |
| Items sourced `wikipedia` | CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/, as share-alike requires. Not NC-SA: the two licences don't mix. |
| Items sourced `amphibiaweb` | The terms of CC BY-NC 4.0 (https://creativecommons.org/licenses/by-nc/4.0/) apply. Offered under CC BY-NC-SA 4.0, which keeps those terms. |
| IUCN-derived: each profile's `taxonomy`, `redList`, `systems`, `habitats`, `elevation` and `range` (unless the next row covers it), and items sourced `iucn`, `iucn_range` or `iucn_range_traced` | No Creative Commons licence. Offered only under the IUCN Red List Terms of Use (below), which forbid reposting or redistribution. |
| Items sourced `birdlife` or `birdlife_range`, the `range` of a profile that credits `birdlife_range` (none today), and the `range` of 115 (Sage Grouse), 116 (Kori Bustard) and 117 (Great Slaty Woodpecker), traced from DataZone screenshots though credited to their Red List maps | No Creative Commons licence. Used by BirdLife International's permission to the owner (email, 2026-12-06), under BirdLife's Data Terms of Use (below). |
| Each profile's `photo` | The licence its `photo.license` records, credited to `photo.credit`, page `photo.page`. |

A `citations.json` entry's `license`, where it has one, records the licence its page states ([`docs/CONTENT_SOURCES.md#citations`](docs/CONTENT_SOURCES.md#citations)).

### IUCN Red List Terms of Use

https://www.iucnredlist.org/terms/terms-of-use (version 3.1, June 2024; quoted from the Wayback copy of 2026-11-01, https://web.archive.org/web/20261101143939/https://www.iucnredlist.org/terms/terms-of-use, because the site refuses scripts).

Section 4: "You may not repost, or redistribute to any third party, IUCN Red List Data in whole, or in part, by any means, including (but not limited to) electronic formats such as internet postings, web downloads, through web services including utilization of The IUCN Red List APIs, through interactive web maps that grant users download access …"

### BirdLife International Data Terms of Use

https://datazone.birdlife.org/terms-and-conditions#data-terms-of-use (read 2026-12-06). BirdLife gave the owner permission by email (2026-12-06) to use its data in the game; these terms still apply. Clause 6: "You will provide a full and appropriate acknowledgement and citation (which includes reference to the version of the Data used) in any materials or publications derived in part or in whole from the Data", so every `birdlife` or `birdlife_range` item shows its factsheet's full citation, with its version year. The ranges of 115, 116 and 117, traced from DataZone maps, show their Red List map's citation instead, which names BirdLife International (the owner's decision, 2026-12-12); these terms still apply to them. Clause 7: "You are required to send, free of charge, an electronic or paper copy of all products published using the Data to BirdLife International". Clause 9: "Use or reproduction of the Data or Derived Products … for commercial purposes is prohibited". Clause 11: "You will not publish, repost, sub-license, resell, redistribute or communicate to any third party or the public the Data in their original format, either whole or in part, alone or combined with other data".

## Map data

The game's realm and country clues and its maps also use these tables in the database (not files in `db/content/`):

- **One Earth bioregions** (realms), CC BY-NC 4.0, https://www.oneearth.org/datasets/. One Earth's page says its file "is under a Attribution-NonCommercial 4.0 International (CC BY-NC 4.0) license, which allows for any non-commercial use as long as you cite One Earth as follows" (as read 2026-11-10). The citation:
  One Earth Bioregions Framework, One Earth. 2023. Los Angeles, CA. oneearth.org
- **Natural Earth** (countries, basemaps), public domain, https://www.naturalearthdata.com/about/terms-of-use/: its data "are in the public domain" (as read 2026-11-10). The region shapes of the picture panel's map (`src/clueGame/regionShapes.json`) are drawn from it too, by `scripts/clue-world-map.ts`.
- **IUCN range maps** (each animal's range), under the IUCN Red List Terms of Use above. Where IUCN offers no spatial data, the range is traced from the species' Red List distribution map (`iucn_range_traced`) and credited with that map's own citation; the same terms apply. Three ranges with this credit (115, 116, 117) were traced from BirdLife DataZone maps instead: next item.
- **BirdLife DataZone range maps** (`birdlife_range`: a bird whose Red List map can't be traced), by BirdLife's permission and under its Data Terms of Use above. The range is traced from a screenshot of the species' DataZone map and, as `birdlife_range`, credited with its factsheet's citation. No profile has that credit today: the three ranges traced this way (115, 116, 117) are credited with their Red List map's citation (the owner's decision, 2026-12-12). The screenshots and the traced polygons are never published.

## Money

Critter Connect is free and will never take money: no ads, no donations, no paid version (decided 2026-11-14).

Several of the sources above allow non-commercial use only. The IUCN Red List Terms of Use, section 3, define it: "“Commercial Use” means a) any use by, on behalf of, or to inform or assist the activities of, a commercial entity (an entity that operates ‘for profit’) or b) use by any individual or non-profit entity for the purposes of revenue generation." The licensor, Haunted Pavement LLC, is a company. This file states those facts; it doesn't say how any source's terms apply to them. Read each source's terms, linked above.
