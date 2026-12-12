# Bird candidates (2026-12-06)

Mission `cc-birds-list` (plan `plans/2026-12-06-cc-birds-list.md`). The first birds for Critter Connect: 6 resident birds for each continent the game opens (Africa, Asia, North America, South America, Oceania), in two look-alike sets of 3, plus one alternate per set. Later missions profile, trace and add one continent each. Source rules for birds: `docs/CONTENT_SOURCES.md#birds`.

This doc names the birds and gives the reasoning. The full table (`birds-candidates.csv`: masses, diet and lifestyle hints, Red List categories, accounts, countries, tracer risks, sign quotes) stays in the mission folder on the agents' server, `/srv/critter-ai/agent-state/missions/cc-birds-list/`, because BirdLife and AVONET values may not be redistributed (`CONTENT_LICENSE.md`).

Taxonomy codes and names marked eBird come from the [eBird](https://ebird.org) taxonomy API (eBird.org, Cornell Lab of Ornithology), used under its non-commercial terms.

**Data credits.**
- BirdLife checklist (names, SIS IDs, Red List category, migratory status): BirdLife International (2026) Data downloaded from https://datazone.birdlife.org on 05/12/2026 (the DataZone checklist file of that date). Used privately under BirdLife's data terms; no rows are reproduced here.
- AVONET (mass, habitat, range and centroid used to build the pool): Tobias, J.A. et al. (2022) AVONET: morphological, ecological and geographical data for all birds. *Ecology Letters* 25(3): 581–597. https://doi.org/10.1111/ele.13898. Used privately to choose birds; no values are reproduced here.

## Method

1. **Pool** (`docs/research/birds-candidates.sql`, read-only, on the dev copy's `ref` schema; `scripts/bird-ref.ts` loads it, `docs/DATABASE_ACCESS.md` says how). A bird is in the pool when:
   - BirdLife, AVONET and the BirdLife↔eBird crosswalk join one to one (match type exactly `1BL to 1eBird`), the eBird code and scientific name are the same in the 2021 and 2026 taxonomies, and the genus hasn't been split or lumped since AVONET;
   - it's resident (BirdLife `Not a migrant` and AVONET migration 1), not a seabird, its AVONET habitat known and not marine, not EX, EW, DD or possibly extinct;
   - its AVONET mass is measured, not inferred, and its range centroid is known.

   Its continent is the game outline (`clue_match_places`) holding the centroid, else the nearest within 2°. 3,897 birds passed: South America 1,450, Africa 804, Asia 632, Oceania 499, North America 473, none 39.
2. **Shortlist** about 15 per continent, across 4 or more orders, preferring a range of 10,000–3,000,000 km² (the foundations tracer refused a continent-scale map) and a centroid in an anchor country. Each was checked for a free account (Wikipedia with references, ADW, All About Birds via Wayback, the Red List and BirdLife pages), a Commons photo (PD, CC0, CC BY or CC BY-SA; the thumbnail looked at to confirm a live bird of the species), and its Country Occurrence (extant, native, resident). Birds with thin accounts were dropped.
3. **Anchor:** each bird must live, in its core range, in a country already held by 2 or more of the 78 animals on its continent, so it plays in that continent's rounds. All 40 have one; no linked pairs were needed.
4. **Sets:** 3 birds sharing a size band or a diet, split by one or two question traits stated in their accounts, or by a sign. Per continent: 3 or more Red List orders among the 6 picks, at most 2 of one family.
5. **Dealer check:** each bird was drafted as a synthetic profile (only what its accounts state) and dealt by the game's own `pickSuspectSet`, `dealClues` and `witnessNotes`, on its continent and in world play, with the alternate standing in for its pick. All 40 deal a set on their continent, **conditional on handoff H30**: the drafts use BirdLife factsheets (live and Wayback), which BirdLife asks AI agents not to read. With every BirdLife-sourced trait, sign and habitat list removed and the country anchors kept (30 habitat lists, 27 traits, 16 signs), 35 of 40 still deal; 5 lose their continent round and need Red List replacement evidence, chiefly the habitat classification: Great Curassow, Sage Grouse (alternate), Northern Screamer, Salvin's Curassow and Tasmanian Native-hen. The dealer fills a round relatives-first, so a bird is dealt with the other list birds and some of the 78, not only its own set; the splits below are what the dealt decks and notes actually were.
6. **Signs:** 4 bird signs were added for these sets (`feather_crest`, `bare_face`, `breast_band`, `casque`); `docs/CONTENT_SOURCES.md#birds` lists them, the reused ones and the ones turned down.

**Columns below.** Bird: the BirdLife name, with the eBird name where it differs. SIS ID: the Red List id (the profile's `iucnId`), linked to the latest assessment. Order and family: the Red List's; most come from the 2018 old site, so confirm them at profiling. AVONET and eBird differ on a few: Pesquet's Parrot is Psittaculidae at eBird; the cassowaries, frogmouths and potoos (not picked) have their own orders there. Band: the game's size band from the pool's mass; a profile's `size` comes only from a tier 1–2 account's stated mass. Anchor: the anchor country code(s). Splits: the dealt deck questions (trait, value, the bird's answer) and the signs dealt as witness notes.

North America: 3 of its 6 picks (California Condor, Gambel's Quail, Yellow-billed Magpie) and the Sage Grouse alternate have an All About Birds capture, so the brief's minimum of 3 is met.

## Sets

### Africa

#### AF1

**Shares:** Big savanna birds in the medium band. By their accounts the bustard and the crane eat a mixed diet and the ground-hornbill insects; the dealt diet question splits them. Alternate: the Shoebill, medium band, eats meat.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Kori Bustard | *Ardeotis kori* | [22691928](https://www.iucnredlist.org/species/22691928/246077557) | `korbus1` | Otidiformes · Otididae | medium | ZMB | [Ardeotis kori Etosha.JPG](https://commons.wikimedia.org/wiki/File:Ardeotis_kori_Etosha.JPG) |
| pick | Grey Crowned Crane (eBird: Gray Crowned-Crane) | *Balearica regulorum* | [22692046](https://www.iucnredlist.org/species/22692046/240198049) | `grccra1` | Gruiformes · Gruidae | medium | ZMB | [Balearica regulorum 1 Luc Viatour.jpg](https://commons.wikimedia.org/wiki/File:Balearica_regulorum_1_Luc_Viatour.jpg) |
| pick | Southern Ground-hornbill (eBird: Southern Ground-Hornbill) | *Bucorvus leadbeateri* | [22682638](https://www.iucnredlist.org/species/22682638/266675349) | `soghor1` | Bucerotiformes · Bucerotidae | medium | ZMB | [Bucorvus leadbeateri toss.jpg](https://commons.wikimedia.org/wiki/File:Bucorvus_leadbeateri_toss.jpg) |
| alternate for Kori Bustard | Shoebill | *Balaeniceps rex* | [22697583](https://www.iucnredlist.org/species/22697583/133840708) | `shoebi1` | Pelecaniformes · Balaenicipitidae | medium | UGA | [Balaeniceps rex 1 (zoo Zurich).jpg](https://commons.wikimedia.org/wiki/File:Balaeniceps_rex_1_(zoo_Zurich).jpg) |

Splits (dealer check, continent round):

- **Kori Bustard**: dealt: diet insects no (mixed), young few no (one), region east-africa yes, habitat shrubland yes; witness notes: `feeds_on_ground`, `loud_calls`, `feather_crest`.
- **Grey Crowned Crane**: dealt: habitat forest yes, shrubland no, young few yes, region north-africa no; witness notes: `throat_patch`, `face_markings`, `territorial`, `feather_crest`, `bare_face`.
- **Southern Ground-hornbill**: dealt: diet insects yes, young few no (one), region east-africa yes, shrubland yes; witness notes: `loud_calls`, `territorial`, `face_markings`, `throat_patch`, `casque`, `bare_face`.
- **Shoebill**: dealt: diet insects no (meat), region north-africa yes (SDN), habitat forest no, young few no; witness notes: `territorial`, `feather_crest`.

#### AF2

**Shares:** Insect-eaters in the small band (the roller's diet isn't stated by its accounts yet). Alternate: the Pale Chanting-goshawk, small band, eats meat.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Ground Woodpecker | *Geocolaptes olivaceus* | [22680945](https://www.iucnredlist.org/species/22680945/118945926) | `growoo1` | Piciformes · Picidae | small | ZAF | [Geocolaptes olivaceus -South Africa-8.jpg](https://commons.wikimedia.org/wiki/File:Geocolaptes_olivaceus_-South_Africa-8.jpg) |
| pick | Southern Yellow-billed Hornbill | *Tockus leucomelas* | [22682384](https://www.iucnredlist.org/species/22682384/263685196) | `sybhor1` | Bucerotiformes · Bucerotidae | small | BWA | [Southern Yellow-Billed Hornbill - Tockus leucomelas..jpg](https://commons.wikimedia.org/wiki/File:Southern_Yellow-Billed_Hornbill_-_Tockus_leucomelas..jpg) |
| pick | Cuckoo Roller (eBird: Cuckoo-roller) | *Leptosomus discolor* | [22682975](https://www.iucnredlist.org/species/22682975/280901247) | `cuckoo1` | Leptosomiformes · Leptosomidae | small | MDG | [Leptosomusdiscolorcrop.jpg](https://commons.wikimedia.org/wiki/File:Leptosomusdiscolorcrop.jpg) |
| alternate for Ground Woodpecker | Pale Chanting-goshawk (eBird: Pale Chanting-Goshawk) | *Melierax canorus* | [22695438](https://www.iucnredlist.org/species/22695438/263715652) | `pacgos1` | Accipitriformes · Accipitridae | small | BWA | [Pale Chanting Goshawk .jpg](https://commons.wikimedia.org/wiki/File:Pale_Chanting_Goshawk_.jpg) |

Splits (dealer check, continent round):

- **Ground Woodpecker**: dealt: diet insects yes, region east-africa no (ZAF/SWZ only), habitat shrubland yes, young few yes; witness notes: `loud_calls`.
- **Southern Yellow-billed Hornbill**: dealt: system freshwater no, habitat forest yes, region central-africa yes, young few yes; witness notes: `feeds_on_ground`, `territorial`, `loud_calls`, `casque`.
- **Cuckoo Roller**: dealt: system freshwater no, young few yes, region east-africa yes (MDG), habitat shrubland yes; witness notes: `face_markings`.
- **Pale Chanting-goshawk**: dealt: diet meat yes (only one), habitat shrubland yes, region north-africa no, lifespan long yes; witness notes: `territorial`.

#### Outcome (mission `cc-birds-africa`, 2026-12-07)

Each set took its alternate as a fourth bird (owner, 2026-12-06). 7 of the 8 are in the game, ids 86–92 in this order; every anchor holds. The Ground Woodpecker shipped on its 2017 assessment's map, linked above. A 2026 assessment (`A288369197`, 2026-2, NT) superseded it on 2026-12-04; mission `cc-birds-south-america` retraced it on the 2026 map (H33): 589,031 km² in one part (2017: 769,486 km²), countries unchanged, `elevation` 0–2,100 m added, and profile 88's `redList` and range credit moved to 2026. Africa's decks and balance are unchanged.

| Id | Bird | Traced | Countries (range minus `notPresent`) | Trace vs page |
|---|---|---|---|---|
| 86 | Grey Crowned Crane | yes | AGO, BDI, BWA, COD, KEN, MOZ, MWI, NAM, RWA, TZA, UGA, ZAF, ZMB, ZWE | ETH 5,810 km² (border patches), GAB 537, MDG 135, CMR 76 (label specks), SWZ 25 (vagrant row) → `notPresent` uncertain |
| 87 | Southern Ground-hornbill | yes | AGO, BDI, BWA, COD, KEN, MOZ, MWI, NAM, RWA, SWZ, TZA, ZAF, ZMB, ZWE | none |
| 88 | Ground Woodpecker | yes (2026 map since `cc-birds-south-america`; 2017 before) | LSO, ZAF | none (SWZ traced, 3,669 km² on the 2026 map, under the line) |
| 89 | Southern Yellow-billed Hornbill | yes | AGO, BWA, MOZ, NAM, SWZ, ZAF, ZMB, ZWE | none |
| 90 | Cuckoo Roller | yes | MDG | none (COM traced, 1,421 km², under the line; Mayotte's FRA covered by its row) |
| 91 | Shoebill | yes (after a tracer fix) | COD, RWA, SDS, TZA, UGA, ZMB | KEN 104,087 km², ETH 68,271 (vagrant row), BDI 9,690 → `notPresent` uncertain; CAF (drawn non-breeding) and SDN listed, not traced |
| 92 | Pale Chanting-goshawk | yes | AGO, BWA, NAM, ZAF, ZWE | none |
| — | Kori Bustard | **refused** (`georef: not placed`, inlierFraction 0.177) | left out, [added later](#the-three-refused-birds) | — |

- **Kori Bustard:** its page draws borders paler than the tracer reads as border, so only coasts placed it, too few. Its ZMB anchor would likely have failed too (only `Possibly Extant` reaches Zambia). Unblocked by a per-map border-tint calibration and an approved substitute anchor.
- **Shoebill:** the tracer first painted its non-breeding patch resident; fixed in `scripts/trace/classify.ts` (`docs/SHAPEFILE_BEST_PRACTICES.md`, Bird-specific notes), every earlier map re-traced identically.
- **Older animals:** only the Aardvark gained a country, LSO, which its `notPresent` already marks uncertain, so its clues don't change. Every older African animal is still in a set (2 or more).
- **Decks dealt** (dealer check on the real profiles, Africa round; every bird PASS). Africa holds 7 birds among its 34 animals; **4 of its 24 sets are all birds** (North America: 3 of 12). Birds per set: 15 sets none, 3 one, 2 two, 4 five. Birds mix with frogs (2 sets), tortoises (3) and mammals (1, a tortoise-seeded set with the Addax); no mammal-seeded set takes a bird.
  - crane: crane, ground-hornbill, yellow-billed hornbill, roller, Shoebill; deck size medium, system fresh water, system land, region central-africa; notes `shallow_wetlands`, `feather_crest`, `bare_face`, `face_markings`, `throat_patch`, `territorial`, `often_in_trees`;
  - ground-hornbill, woodpecker, goshawk: ground-hornbill, woodpecker, yellow-billed hornbill, roller, goshawk; deck system fresh water, habitat desert, habitat forest, region central-africa; notes `territorial`, `loud_calls`, `often_in_trees`;
  - yellow-billed hornbill, roller: crane, ground-hornbill, yellow-billed hornbill, roller, goshawk; deck size medium, system fresh water, habitat desert, region central-africa; notes `territorial`, `often_in_trees`, `loud_calls`;
  - Shoebill: crane, ground-hornbill, yellow-billed hornbill, Shoebill, goshawk; deck size medium, region southern-africa, habitat forest, young few; notes `shallow_wetlands`, `feather_crest`.
- **False "no"s** (`docs/CONTENT_SOURCES.md#birds`, signs): 8 on Africa, 0 on Anywhere, all on older mysteries. In the four frogs' set with the woodpecker, the Madagascar Tomato Frog's and Desert Rain Frog's `burrower` note shows the woodpecker, which digs its nest tunnels, as not fitting; in two tortoise sets with the ground-hornbill, the tortoises' `feeds_on_ground` note does the same to it. The owner's call (H34).

### Asia

#### AS1

**Shares:** Big forest and grassland birds in the medium band; every account gives a mixed diet (plants and animals). Alternate: the Green Peafowl, medium band.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Indian Peafowl | *Pavo cristatus* | [22679435](https://www.iucnredlist.org/species/22679435/154429562) | `compea` | Galliformes · Phasianidae | medium | IND | [Indian peafowl (Pavo cristatus) male.jpg](https://commons.wikimedia.org/wiki/File:Indian_peafowl_(Pavo_cristatus)_male.jpg) |
| pick | Great Hornbill | *Buceros bicornis* | [22682453](https://www.iucnredlist.org/species/22682453/184603863) | `grehor1` | Bucerotiformes · Bucerotidae | medium | MMR | [Buceros bicornis 5.jpg](https://commons.wikimedia.org/wiki/File:Buceros_bicornis_5.jpg) |
| pick | Great Indian Bustard | *Ardeotis nigriceps* | [22691932](https://www.iucnredlist.org/species/22691932/134188105) | `indbus1` | Otidiformes · Otididae | medium | IND | [Ardeotis nigriceps -Rajasthan, India-6.jpg](https://commons.wikimedia.org/wiki/File:Ardeotis_nigriceps_-Rajasthan,_India-6.jpg) |
| alternate for Indian Peafowl | Green Peafowl | *Pavo muticus* | [22679440](https://www.iucnredlist.org/species/22679440/131749282) | `grepea1` | Galliformes · Phasianidae | medium | THA | [Green Peafowl - Baluran NP - East Java MG 7995 (29726908551).jpg](https://commons.wikimedia.org/wiki/File:Green_Peafowl_-_Baluran_NP_-_East_Java_MG_7995_(29726908551).jpg) |

Splits (dealer check, continent round):

- **Indian Peafowl**: dealt (with Big-headed Turtle): covering feathers yes, diet insects no (mixed), habitat forest yes, young few yes; witness notes: `feather_crest`, `bare_face`.
- **Great Hornbill**: dealt (with Golden Snub-nosed Monkey): covering feathers yes, diet insects no (mixed), habitat forest yes, young few no (one); witness notes: `fruit_eater`, `seed_spreader`, `often_in_trees`.
- **Great Indian Bustard**: dealt (with Big-headed Turtle): covering feathers yes, diet insects no (mixed), habitat forest no (grassland only), region east-asia no (IND only); witness notes: `breast_band`.
- **Green Peafowl**: dealt (with Big-headed Turtle): covering feathers yes, habitat forest yes, habitat grassland yes, region east-asia yes; witness notes: `loud_calls`, `feather_crest`.

#### AS2

**Shares:** Insect-eaters of South and South-east Asian forest: trogon and bee-eater in the tiny band, malkoha small (its accounts add plants). Alternate: the Great Slaty Woodpecker, small band, insects.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Red-headed Trogon | *Harpactes erythrocephalus* | [22682854](https://www.iucnredlist.org/species/22682854/263971309) | `rehtro1` | Trogoniformes · Trogonidae | tiny | VNM | [Harpactes erythrocephalus - Khao Yai.jpg](https://commons.wikimedia.org/wiki/File:Harpactes_erythrocephalus_-_Khao_Yai.jpg) |
| pick | Blue-bearded Bee-eater | *Nyctyornis athertoni* | [22683664](https://www.iucnredlist.org/species/22683664/264032074) | `bbbeat1` | Coraciiformes · Meropidae | tiny | MMR | [Nyctyornis athertoni - Khao Yai.jpg](https://commons.wikimedia.org/wiki/File:Nyctyornis_athertoni_-_Khao_Yai.jpg) |
| pick | Sirkeer Malkoha | *Taccocua leschenaultii* | [22684104](https://www.iucnredlist.org/species/22684104/282308914) | `sirmal1` | Cuculiformes · Cuculidae | small | IND | [Sirkeer Malkoha by Tisha Mukherjee 01.jpg](https://commons.wikimedia.org/wiki/File:Sirkeer_Malkoha_by_Tisha_Mukherjee_01.jpg) |
| alternate for Red-headed Trogon | Great Slaty Woodpecker | *Mulleripicus pulverulentus* | [22681585](https://www.iucnredlist.org/species/22681585/241500854) | `grswoo1` | Piciformes · Picidae | small | KHM | [Great Slaty Woodpecker Kaladhungi Nainital Uttarakhand India 07.10.2014.jpg](https://commons.wikimedia.org/wiki/File:Great_Slaty_Woodpecker_Kaladhungi_Nainital_Uttarakhand_India_07.10.2014.jpg) |

Splits (dealer check, continent round):

- **Red-headed Trogon**: dealt (with Wallace's Flying Frog): covering feathers yes, diet insects yes, habitat forest yes, region east-asia yes; witness notes: `breast_band`, `bare_face`.
- **Blue-bearded Bee-eater**: dealt (with Wallace's Flying Frog): covering feathers yes, diet insects yes, habitat shrubland no, region east-asia yes; no witness note dealt.
- **Sirkeer Malkoha**: dealt (with Big-headed Turtle): covering feathers yes, diet insects no (mixed), habitat forest yes, region east-asia no (south Asia only); witness notes: `bare_face`, `white_tail_tip`.
- **Great Slaty Woodpecker**: dealt (all birds): diet insects yes, habitat savanna yes (only one), region east-asia yes, young few yes; witness notes: `often_in_trees`.

#### Outcome (mission `cc-birds-asia`, 2026-12-09)

Each set took its alternate as a fourth bird (owner, 2026-12-06). 6 of the 8 are in the game, ids 109–114 in this order; every anchor holds. Every PNG's assessment is the latest. Asia now holds 24 animals (18 → 24) in 22 sets (16 → 22).

| Id | Bird | Traced | Countries (range minus `notPresent`) | Trace vs page |
|---|---|---|---|---|
| 109 | Great Hornbill | yes | BGD, CHN, IDN, IND, KHM, LAO, MMR, MYS, NPL, THA, VNM | BTN listed, 1,705 km² of label specks (the page draws no fill there), under the line |
| 110 | Great Indian Bustard | yes (hatched Possibly Extinct not kept) | IND, PAK | NPL 818 km² (Himalayan relief specks) → `notPresent` `uncertain`; PAK traced 5,102 km² (the Thar fill over the border into Cholistan) and listed: kept |
| 111 | Red-headed Trogon | yes (non-breeding strip not kept) | BTN, CHN, IDN, IND, KHM, LAO, MMR, MYS, NPL, THA, VNM | HKG 356 km² → `notPresent` `uncertain`; BGD listed, 971 km² (its page fill is mostly the non-breeding strip), under the line |
| 112 | Blue-bearded Bee-eater | yes | BGD, BTN, CHN, IND, KHM, LAO, MMR, NPL, THA, VNM | MYS 66 km² (a speck on Kuala Lumpur's label) → `notPresent` `uncertain` |
| 113 | Sirkeer Malkoha | yes | IND, LKA, NPL, PAK | BTN 2,484 km² (label and relief specks) → `notPresent` `uncertain` |
| 114 | Green Peafowl | yes (hatched Possibly Extinct not kept) | CHN, IDN, KHM, LAO, MMR, THA, VNM | BTN 231 km² (label), TWN 69 (a speck) → `notPresent` `uncertain`; its extinct BGD, IND, MYS rows not traced |
| — | Indian Peafowl | **refused** (`unknown layout: frame left edge`) | left out | — |
| — | Great Slaty Woodpecker | **refused** (`georef: not placed`, inlierFraction 0.353) | left out, [added later](#the-three-refused-birds) | — |

- **Indian Peafowl:** its introduced populations (Australia, Florida, Hawaii) make its page a world map, about 19.8 km per pixel, which the template refuses by design (`docs/SHAPEFILE_BEST_PRACTICES.md`, Bird-specific notes). AS1 ships three birds. Unblocked by real range polygons (BirdLife's spatial data, on request: the owner's call) or a world-page tracer mode with its own accuracy run.
- **Great Slaty Woodpecker:** the Kori Bustard's case: its page's borders are paler than the tracer reads as border, on a frame mostly sea, so too few features placed it, though the fit looked right. AS2 ships three birds. Unblocked by a per-page border-tint calibration that re-traces every shipped map and compares, or by BirdLife's spatial data.
- **Older animals:** only the Indian Pangolin (59) gained a country, Pakistan: its 2019 assessment lists it resident, and the bustard and the malkoha now hold it too, so its country clue names Pakistan. All 18 older Asia animals are in a set (1 or more).
- **No other continent changes:** every bird is on Asia only (the globe and the game agree); Africa's, North America's, South America's and Oceania's rows are unchanged.
- **Decks dealt** (dealer check on the real profiles, Asia round; every bird PASS). Asia holds 7 birds (with Oceania's Papuan Hornbill) among its 24 animals; **6 of its 22 sets are all birds** (South America 7 of 18, Oceania 6 of 11, Africa 4 of 24, North America 3 of 12). Birds per set: 13 sets none, 3 two, 6 five. Birds mix with amphibians (2 sets: Wallace's Flying Frog, the Purple Frog and the Chinese Giant Salamander with the trogon and the Green Peafowl or the malkoha) and turtles (1: the Big-headed, Spiny Hill and Yangtze Giant Softshell Turtles with both hornbills); 3 of the 9 sets holding a bird are mixed. No Asia bird deck deals the size question; region, habitat and young carry them.
  - Great Hornbill: Papuan Hornbill, Great Hornbill, bustard, malkoha, Green Peafowl; deck habitat forest, habitat grassland, habitat shrubland, region south-asia; notes `loud_calls`, `territorial`, `fruit_eater`;
  - bustard: Great Hornbill, bustard, bee-eater, malkoha, Green Peafowl; deck habitat forest, habitat grassland, region east-asia, young few; notes `feather_crest`, `loud_calls`, `territorial`;
  - trogon, Green Peafowl: Papuan Hornbill, bustard, trogon, malkoha, Green Peafowl; deck habitat grassland, habitat savanna, habitat shrubland, region south-asia; notes `bare_face` (trogon), `feather_crest`, `bare_face`, `loud_calls` (Green Peafowl);
  - bee-eater: Papuan Hornbill, bustard, bee-eater, malkoha, Green Peafowl; deck habitat forest, habitat grassland, habitat shrubland, region south-asia; note `throat_patch`;
  - malkoha: Great Hornbill, bustard, trogon, malkoha, Green Peafowl; deck habitat forest, habitat grassland, region southeast-asia, young few; no note (it carries no sign).
- **Look-alikes:** the two hornbills share 3 Asia sets and 4 Anywhere sets; region parts them in Asia (the Great Hornbill says yes to south or east Asia, the Papuan Hornbill no), and size (medium against small) or region on Anywhere. AS2's trogon and bee-eater are never dealt together. On Anywhere the Green Peafowl meets the Galliformes (Ocellated Turkey, Great Curassow, Gambel's Quail, Andean Guan): region east-asia, young few or habitat grassland parts it.
- **Balance** (bot, Asia; found 99–100% throughout): ★★★ careful 82% → 82%, expert 89% → 86%, reader 61% → 63%.
- **Size:** Asia's band split fell from 0.738 to 0.713 (medium 5 → 7, no `size` 3 → 7). Only the Great Hornbill (ADW) and the bustard (Baker) carry `size`; the Green Peafowl's sources give only a male's mass (`docs/CONTENT_SOURCES.md#birds`, the `size` row).
- **False "no"s** (`docs/CONTENT_SOURCES.md#birds`, signs; shipped under H34 = a): 0 listed on Asia, 12 universal (both hornbills in the turtle set, `toothless` and `eggs_on_land`), 2.5% of Asia's rounds; 10 listed on Anywhere only (`face_markings` via the Great Curassow and the Green Peafowl, `feeds_on_ground` via the Malleefowl, on the Ocellated Turkey's and Gambel's Quail's mysteries), 1.1% of Anywhere rounds; none on a new bird's own mystery. The Great Hornbill, the trogon and the malkoha dropped `white_tail_tip`, since the audit found the Papuan Hornbill holds it and their own notes showed it as not fitting.

### North America

#### NA1

**Shares:** Big birds in the medium band. Turkey and curassow eat a mixed diet; the condor eats meat, which the dealt diet question splits. Alternate: the Sage Grouse, medium by its ADW mass but small by the pool's mass (confirm at profiling).

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | California Condor | *Gymnogyps californianus* | [22697636](https://www.iucnredlist.org/species/22697636/181151405) | `calcon` | Cathartiformes · Cathartidae | medium | USA | [California-Condor3-Szmurlo edit.jpg](https://commons.wikimedia.org/wiki/File:California-Condor3-Szmurlo_edit.jpg) |
| pick | Ocellated Turkey | *Meleagris ocellata* | [22679529](https://www.iucnredlist.org/species/22679529/178204994) | `ocetur1` | Galliformes · Phasianidae | medium | MEX | [Meleagris ocellata1.jpg](https://commons.wikimedia.org/wiki/File:Meleagris_ocellata1.jpg) |
| pick | Great Curassow | *Crax rubra* | [22678521](https://www.iucnredlist.org/species/22678521/178001922) | `grecur1` | Galliformes · Cracidae | medium | HND | [Crax rubra (Great Curassow) - male.jpg](https://commons.wikimedia.org/wiki/File:Crax_rubra_(Great_Curassow)_-_male.jpg) |
| alternate for California Condor | Sage Grouse (eBird: Greater Sage-Grouse) | *Centrocercus urophasianus* | [22679503](https://www.iucnredlist.org/species/22679503/277362011) | `saggro` | Galliformes · Phasianidae | small | USA | [Centrocercus urophasianus Bighorn National Forest.jpg](https://commons.wikimedia.org/wiki/File:Centrocercus_urophasianus_Bighorn_National_Forest.jpg) |

Splits (dealer check, continent round):

- **California Condor**: dealt (with turkey, curassow, magpie, amazon): diet meat yes, diet plants no, habitat savanna yes, region usa-canada yes; witness notes: `territorial`, `bare_face`.
- **Ocellated Turkey**: dealt (with condor, curassow, quail, magpie): diet meat no, habitat grassland yes, region usa-canada no, young many yes; witness notes: `feeds_on_ground`, `forest_floor`, `face_markings`, `bare_face`.
- **Great Curassow**: dealt (with condor, turkey, quail, magpie): diet meat no, habitat grassland no, region usa-canada no, young many no; witness notes: `feeds_on_ground`, `forest_floor`, `feather_crest`.
- **Sage Grouse**: dealt as condor's alternate (with turkey, curassow, quail, magpie): habitat desert no, habitat forest no, region usa-canada yes, young one no; witness notes: `face_markings`.

#### NA2

**Shares:** Small band. Quail and magpie eat a mixed diet, the amazon plants. Alternate: the Keel-billed Toucan, small band, mixed diet.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Gambel's Quail | *Callipepla gambelii* | [22679609](https://www.iucnredlist.org/species/22679609/138721794) | `gamqua` | Galliformes · Odontophoridae | small | USA | [Callipepla gambelii male.jpg](https://commons.wikimedia.org/wiki/File:Callipepla_gambelii_male.jpg) |
| pick | Yellow-billed Magpie | *Pica nutalli* | [22705874](https://www.iucnredlist.org/species/22705874/179580012) | `yebmag` | Passeriformes · Corvidae | small | USA | [Pica nuttalli 08036.JPG](https://commons.wikimedia.org/wiki/File:Pica_nuttalli_08036.JPG) |
| pick | Yellow-naped Amazon | *Amazona auropalliata* | [22686342](https://www.iucnredlist.org/species/22686342/180373727) | `yenpar1` | Psittaciformes · Psittacidae | small | HND | [Amazona auropalliata -upper body-8.jpg](https://commons.wikimedia.org/wiki/File:Amazona_auropalliata_-upper_body-8.jpg) |
| alternate for Yellow-naped Amazon | Keel-billed Toucan | *Ramphastos sulfuratus* | [22682102](https://www.iucnredlist.org/species/22682102/168670038) | `kebtou1` | Piciformes · Ramphastidae | small | HND | [Keel-billed toucan (Ramphastos sulfuratus) - Belize.jpg](https://commons.wikimedia.org/wiki/File:Keel-billed_toucan_(Ramphastos_sulfuratus)_-_Belize.jpg) |

Splits (dealer check, continent round):

- **Gambel's Quail**: dealt (with turkey, curassow, magpie, amazon): diet mixed yes, habitat desert yes, habitat shrubland yes, region central-america yes; witness notes: `feeds_on_ground`, `face_markings`, `feather_crest`.
- **Yellow-billed Magpie**: dealt (with condor, turkey, curassow, quail): diet meat no, habitat grassland no, region usa-canada yes, young many no; witness notes: `feeds_on_ground`, `bare_face`.
- **Yellow-naped Amazon**: dealt (with condor, turkey, curassow, quail): diet mixed no (plants), habitat desert no, habitat shrubland yes, region usa-canada no; witness notes: `territorial`, `bare_face`.
- **Keel-billed Toucan**: dealt as amazon's alternate (with turkey, curassow, quail, magpie): trees yes yes, habitat desert no, young many no, region central-america yes; witness notes: `fruit_eater`, `bare_face`.

#### Outcome (mission `cc-birds-north-america`, 2026-12-06)

Each set took its alternate as a fourth bird (owner, 2026-12-06). 7 of the 8 are in the game, ids 79–85 in this order; the Yellow-naped Amazon's map and assessment are the newer `A180373727` (2021, CR), linked above.

| Id | Bird | Traced | Countries (range minus `notPresent`) | Trace vs page |
|---|---|---|---|---|
| 79 | California Condor | yes | USA | CAN (211 km² of relief specks) → `notPresent` uncertain |
| 80 | Ocellated Turkey | yes | GTM, MEX | none |
| 81 | Great Curassow | yes | BLZ, COL, CRI, ECU, GTM, HND, MEX, NIC, PAN, SLV | none |
| 82 | Gambel's Quail | yes (Hawaii's introduced class not kept) | MEX, USA | none |
| 83 | Yellow-billed Magpie | yes | USA | none |
| 84 | Yellow-naped Amazon | yes | CRI, GTM, HND, MEX, NIC, SLV | none |
| 85 | Keel-billed Toucan | yes | BLZ, COL, CRI, GTM, HND, MEX, NIC, PAN, VEN | DOM (93 km² of relief specks) → `notPresent` uncertain |
| — | Sage Grouse | **refused** (`georef: not placed`, aspect check) | left out, [added later](#the-three-refused-birds) | — |

- **Sage Grouse:** its map's frame is inland, so the Pacific coasts fall off it and only the straight 49° N border is left to place it by; the fit slid ~160 px east and the aspect check refused it, as designed. Unblocked by IUCN polygons, or a tracer that scores reference points pushed off the frame.
- **Decks dealt** (dealer check on the real profiles, continent round; every bird PASS). North America now holds 7 birds among its 20 animals, so each bird's set is mostly birds:
  - condor, curassow: condor, turkey, curassow, quail, amazon; deck diet meat, diet plants, habitat savanna, region usa-canada; notes `bare_face`, `feather_crest`;
  - turkey, quail: turkey, curassow, quail, magpie, amazon; deck diet mixed, habitat savanna, habitat shrubland, region central-america; notes `bare_face`, `face_markings`, `feather_crest`, `feeds_on_ground`;
  - magpie, amazon, toucan: turkey, quail, magpie, amazon, toucan; deck as the turkey's; notes `town_dweller`, `feeds_on_ground`, `bare_face`.
- **South America** (curassow and toucan reach COL, ECU, VEN): curassow with Giant Armadillo, Brown-throated Sloth, Andean Bear and the toucan (deck young few, covering fur, diet mixed, habitat grassland; note `fruit_eater`); toucan with Dyeing Poison Dart Frog, Suriname Toad, Andean Bear and the curassow (deck covering feathers, habitat grassland, diet insects, young few; notes `throat_patch`, `fruit_eater`, `seed_spreader`, `often_in_trees`). No older animal gained or lost a country, and every older North and South America animal is still in a set.

### South America

#### SA1

**Shares:** Fruit-eaters in the small band (each holds the `fruit_eater` sign); macaw and cock-of-the-rock have a mixed diet by account, the toucan's is left out. Alternate: the Long-wattled Umbrellabird, small band, fruit-eater.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Hyacinth Macaw | *Anodorhynchus hyacinthinus* | [22685516](https://www.iucnredlist.org/species/22685516/202613596) | `hyamac1` | Psittaciformes · Psittacidae | small | BRA | [Anodorhynchus hyacinthinus -Brazilian Pantanal-8.jpg](https://commons.wikimedia.org/wiki/File:Anodorhynchus_hyacinthinus_-Brazilian_Pantanal-8.jpg) |
| pick | Andean Cock-of-the-rock | *Rupicola peruvianus* | [22700974](https://www.iucnredlist.org/species/22700974/130267257) | `andcot1` | Passeriformes · Cotingidae | small | PER | [Rupicola peruvianus, Manu, Peru 1.jpg](https://commons.wikimedia.org/wiki/File:Rupicola_peruvianus,_Manu,_Peru_1.jpg) |
| pick | Grey-breasted Mountain-toucan (eBird: Gray-breasted Mountain-Toucan) | *Andigena hypoglauca* | [22682055](https://www.iucnredlist.org/species/22682055/221678095) | `gybmot1` | Piciformes · Ramphastidae | small | ECU, PER | [Gray-breasted Mountain-Toucan (Andigena hypoglauca).jpg](https://commons.wikimedia.org/wiki/File:Gray-breasted_Mountain-Toucan_(Andigena_hypoglauca).jpg) |
| alternate for Hyacinth Macaw | Long-wattled Umbrellabird | *Cephalopterus penduliger* | [22700936](https://www.iucnredlist.org/species/22700936/222825005) | `lowumb1` | Passeriformes · Cotingidae | small | ECU | [Long-wattled Umbrellabird - South Ecuador S4E8115 (16213159194).jpg](https://commons.wikimedia.org/wiki/File:Long-wattled_Umbrellabird_-_South_Ecuador_S4E8115_(16213159194).jpg) |

Splits (dealer check, continent round):

- **Hyacinth Macaw**: dealt (with Floreana Giant Tortoise, Andean Cock-of-the-rock, Giant Coot, Salvin's Curassow): covering feathers yes, system freshwater no, habitat grassland yes, habitat wetlands no; witness notes: `fruit_eater`, `seed_spreader`, `feeds_on_ground`.
- **Andean Cock-of-the-rock**: dealt (with Andean Bear, Hyacinth Macaw, Giant Coot, Salvin's Curassow): covering feathers yes, young few no, habitat savanna no, habitat wetlands yes; witness notes: `fruit_eater`, `seed_spreader`, `feather_crest`.
- **Grey-breasted Mountain-toucan**: dealt (with Suriname Toad, Hyacinth Macaw, Andean Cock-of-the-rock, Northern Screamer): covering feathers yes, system freshwater no, habitat grassland no, habitat wetlands no; witness notes: `fruit_eater`, `seed_spreader`, `bare_face`.
- **Long-wattled Umbrellabird**: dealt (with Floreana Giant Tortoise, Andean Bear, Andean Cock-of-the-rock, Giant Coot): covering feathers yes, birth eggs yes, system freshwater no, habitat wetlands no; witness notes: `fruit_eater`, `feather_crest`.

#### SA2

**Shares:** The medium band by the pool's mass (no tier 1-2 mass yet, so the profiles carry no `size`), and plant-leaning diets: the screamer eats plants, the curassow a mixed diet, the coot's is left out. Alternate: the Andean Guan, small band.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Northern Screamer | *Chauna chavaria* | [22679726](https://www.iucnredlist.org/species/22679726/222706866) | `norscr1` | Anseriformes · Anhimidae | medium | COL | [Northern Screamer (Chauna chavaria) (8079739033).jpg](https://commons.wikimedia.org/wiki/File:Northern_Screamer_(Chauna_chavaria)_(8079739033).jpg) |
| pick | Giant Coot | *Fulica gigantea* | [22692943](https://www.iucnredlist.org/species/22692943/281017403) | `giacoo1` | Gruiformes · Rallidae | medium | BOL, PER | [Fulica gigantea Chile.jpg](https://commons.wikimedia.org/wiki/File:Fulica_gigantea_Chile.jpg) |
| pick | Salvin's Curassow | *Mitu salvini* | [22678472](https://www.iucnredlist.org/species/22678472/264100361) | `salcur1` | Galliformes · Cracidae | medium | PER | [Mitu salvini 57851272 (cropped).jpg](https://commons.wikimedia.org/wiki/File:Mitu_salvini_57851272_(cropped).jpg) |
| alternate for Salvin's Curassow | Andean Guan | *Penelope montagnii* | [22678364](https://www.iucnredlist.org/species/22678364/264073050) | `andgua1` | Galliformes · Cracidae | small | ECU, PER | [Penelope montagnii (Pava andina) (24819545215).jpg](https://commons.wikimedia.org/wiki/File:Penelope_montagnii_(Pava_andina)_(24819545215).jpg) |

Splits (dealer check, continent round):

- **Northern Screamer**: dealt (with Dyeing Poison Dart Frog, Hyacinth Macaw, Andean Cock-of-the-rock, Grey-breasted Mountain-toucan): covering feathers yes, system freshwater yes, habitat grassland no, habitat wetlands yes; witness notes: `face_markings`, `territorial`, `feather_crest`, `bare_face`.
- **Giant Coot**: dealt (with Dyeing Poison Dart Frog, Hyacinth Macaw, Andean Cock-of-the-rock, Salvin's Curassow): covering feathers yes, young few yes, habitat grassland no, habitat wetlands yes; witness notes: `territorial`.
- **Salvin's Curassow**: dealt (with Floreana Giant Tortoise, Hyacinth Macaw, Andean Cock-of-the-rock, Giant Coot): covering feathers yes, system freshwater no, habitat grassland no, habitat wetlands no; witness notes: `fruit_eater`, `feeds_on_ground`, `feather_crest`.
- **Andean Guan**: dealt (with Suriname Toad, Hyacinth Macaw, Andean Cock-of-the-rock, Northern Screamer): covering feathers yes, young one yes, habitat grassland no, habitat wetlands no; no witness note dealt.

#### Outcome (mission `cc-birds-south-america`, 2026-12-08)

Each set took its alternate as a fourth bird (owner, 2026-12-06). All 8 are in the game, ids 101–108 in this order; every anchor holds. Every PNG's assessment is the latest. South America now holds 26 animals (17 → 26: the 8 birds, and Darwin's Frog, below).

| Id | Bird | Traced | Countries (range minus `notPresent`) | Trace vs page |
|---|---|---|---|---|
| 101 | Hyacinth Macaw | yes | BOL, BRA | none (PRY traced and listed, 3,652 km², under the line) |
| 102 | Andean Cock-of-the-rock | yes | BOL, COL, ECU, PER | BRA 5,872 km², CRI 62 (park-lettering specks) → `notPresent` `uncertain`; VEN listed, under the line |
| 103 | Grey-breasted Mountain-toucan | yes | COL, ECU, PER | BRA 3,582 km², BOL 1,131, VEN 56 (park-lettering specks) → `notPresent` `uncertain` |
| 104 | Northern Screamer | yes | COL, VEN | PAN 20 km² (Darién lettering) → `notPresent` `uncertain` |
| 105 | Giant Coot | yes | ARG, BOL, CHL, PER | none |
| 106 | Salvin's Curassow | yes | COL, ECU, PER | none |
| 107 | Long-wattled Umbrellabird | yes | COL, ECU | none |
| 108 | Andean Guan | yes | BOL, COL, ECU, PER, VEN | CRI 39 km² (a speck on the CRI–PAN border lines) → `notPresent` `uncertain`; ARG listed as origin uncertain, not traced |

- **Park lettering:** the cock-of-the-rock's and the mountain-toucan's maps print national-park names east of the Andes in pale grey-green, which the tracer reads as faint fill (about 12,700–12,800 km² of specks each). The country rule handles the specks; a few dots show on their range maps. A tracer fix would re-trace every shipped map (`docs/SHAPEFILE_BEST_PRACTICES.md`, Bird-specific notes).
- **Older animals:** Darwin's Frog gained Chile (its assessment lists it): the Giant Coot is Chile's second holder, so the two-animal rule keeps CHL for both. The frog had no country before, so it now plays South America and gains region and continent traits. No other older profile changed. All 17 older South America animals are in a set (1 to 5 sets each).
- **No North America change:** the screamer's (20 km²) and the guan's (39 km²) Central America specks are under the line and off the globe; North America's rows are unchanged.
- **Decks dealt** (dealer check on the real profiles, South America round; every bird PASS). South America holds 10 birds (with North America's Great Curassow and Keel-billed Toucan) among its 26 animals; **7 of its 18 sets are all birds** (Oceania 6 of 11, Africa 4 of 24, North America 3 of 12). Birds per set: 8 sets none (mammals and tortoises), 1 one, 2 two, 7 five. Birds mix only with amphibians (the frogs and the Suriname Toad, 3 sets) and, in one of those, the Giant Armadillo; no mammal- or tortoise-seeded set takes a bird. Its decks deal no Range question, so habitat, system, diet and young carry them.
  - macaw, umbrellabird (with the Keel-billed Toucan, cock-of-the-rock, coot or Salvin's): deck diet mixed, system freshwater, habitat grassland, young few; notes `bare_face`, `fruit_eater`, `seed_spreader`, `feather_crest`, `often_in_trees`, `loud_calls`;
  - cock-of-the-rock: Keel-billed Toucan, macaw, cock-of-the-rock, screamer, umbrellabird; the same deck; notes `feather_crest`, `fruit_eater`, `seed_spreader`;
  - mountain-toucan: macaw, cock-of-the-rock, mountain-toucan, screamer, coot; deck system freshwater, system terrestrial, habitat forest, habitat grassland; notes `bare_face`, `fruit_eater`;
  - screamer, coot: Great Curassow, cock-of-the-rock, screamer, coot, guan; deck system freshwater, system terrestrial, habitat forest, young few; notes `feather_crest`, `high_mountains`;
  - Salvin's: macaw, cock-of-the-rock, coot, Salvin's, guan; deck system freshwater, habitat forest, habitat grassland, young few; notes `feather_crest`, `fruit_eater`;
  - guan (with the Great Curassow): Great Curassow, macaw, cock-of-the-rock, coot, guan; the same deck; notes `high_mountains`, `fruit_eater`.
- **Relatives:** the cracids meet: the guan with the Great Curassow (2 sets) and with Salvin's (1); the two curassows only on Anywhere (with the Ocellated Turkey and the Malleefowl), parted by region. The guan parts from both on young (few against one). The cotingas (cock-of-the-rock, umbrellabird) share 2 sets. The toucans (Keel-billed, mountain-toucan) never share one.
- **Size:** South America's band split rose from 0.648 to 0.715 (17 → 26 animals: tiny 2 → 3, small 1 → 3, no `size` 1 → 7). Only the macaw and the mountain-toucan have a tier 1–2 mass (ADW), so no South America bird deck deals the size question.
- **Flightless swimmer:** the Giant Coot's adults are only "nearly" flightless, so `flightless` is withheld and `swimmer` held, not carried, until the owner decides on flightless swimmers; the game makes it fly when released.
- **False "no"s** (`docs/CONTENT_SOURCES.md#birds`, signs; shipped under H34 = a): 0 listed on South America, 14 universal (the Keel-billed Toucan, the screamer and the coot in the frog sets, `toothless` and `eggs_on_land`), 5.4% of its rounds; 8 listed on Anywhere only (`feeds_on_ground` via the Malleefowl and Salvin's, `face_markings` via the Great Curassow and the macaw), 1.5% of Anywhere rounds; none on a new bird's own mystery. The macaw and Salvin's dropped `feeds_on_ground`, and the macaw and the screamer `face_markings`, since their own notes showed another bird as not fitting.

### Oceania

#### OC1

**Shares:** New Guinea forest birds in the small band, all three fruit-eaters (`fruit_eater`): hornbill and bird-of-paradise mixed diets, the parrot plants. Alternate: the Palm Cockatoo, small band, mixed diet.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Papuan Hornbill (eBird: Blyth's Hornbill) | *Rhyticeros plicatus* | [22682544](https://www.iucnredlist.org/species/22682544/184674368) | `blyhor1` | Bucerotiformes · Bucerotidae | small | PNG | [Rhyticeros plicatus.jpg](https://commons.wikimedia.org/wiki/File:Rhyticeros_plicatus.jpg) |
| pick | Pesquet's Parrot | *Psittrichas fulgidus* | [22685025](https://www.iucnredlist.org/species/22685025/118772050) | `pespar1` | Psittaciformes · Psittacidae | small | PNG | [Psittrichas fulgidus -Jurong BirdPark-6.jpg](https://commons.wikimedia.org/wiki/File:Psittrichas_fulgidus_-Jurong_BirdPark-6.jpg) |
| pick | Raggiana Bird-of-paradise (eBird: Raggiana Bird-of-Paradise) | *Paradisaea raggiana* | [22706253](https://www.iucnredlist.org/species/22706253/130413724) | `rbopar1` | Passeriformes · Paradisaeidae | small | PNG | [Raggiana Bird-of-Paradise wild 5.jpg](https://commons.wikimedia.org/wiki/File:Raggiana_Bird-of-Paradise_wild_5.jpg) |
| alternate for Papuan Hornbill | Palm Cockatoo | *Probosciger aterrimus* | [22684723](https://www.iucnredlist.org/species/22684723/221314898) | `palcoc1` | Psittaciformes · Cacatuidae | small | AUS, PNG | [Probosciger aterrimus, Cape York 1.jpg](https://commons.wikimedia.org/wiki/File:Probosciger_aterrimus,_Cape_York_1.jpg) |

Splits (dealer check, continent round):

- **Papuan Hornbill**: dealt (with Pesquet's Parrot, Malleefowl, Tasmanian Native-hen, Superb Lyrebird): diet plants no, young few no, habitat savanna no, region melanesia yes; witness notes: `fruit_eater`, `throat_patch`, `bare_face`.
- **Pesquet's Parrot**: dealt (with Papuan Hornbill, Malleefowl, Tasmanian Native-hen, Superb Lyrebird): diet plants yes, young few no, habitat savanna no, region melanesia yes; witness notes: `fruit_eater`, `bare_face`.
- **Raggiana Bird-of-paradise**: dealt (with Pesquet's Parrot, Malleefowl, Tasmanian Native-hen, Superb Lyrebird): diet mixed yes, habitat savanna no, region australia-nz no, young one yes; witness notes: `fruit_eater`, `throat_patch`.
- **Palm Cockatoo**: dealt (with Pesquet's Parrot, Raggiana Bird-of-paradise, Malleefowl, Superb Lyrebird): diet plants no, habitat savanna yes, young many no, region australia-nz yes; witness notes: `fruit_eater`, `seed_spreader`, `territorial`.

#### OC2

**Shares:** Australian ground birds in the small band: Malleefowl and native-hen mixed diets, the lyrebird insects. Alternate: the Plains-wanderer, tiny band.

| Role | Bird | Latin | SIS ID | eBird | Order · family (Red List) | Band | Anchor | Photo |
|---|---|---|---|---|---|---|---|---|
| pick | Malleefowl | *Leipoa ocellata* | [22678646](https://www.iucnredlist.org/species/22678646/212766400) | `mallee1` | Galliformes · Megapodiidae | small | AUS | [Leipoa ocellata -Ongerup, Western Australia, Australia-8.jpg](https://commons.wikimedia.org/wiki/File:Leipoa_ocellata_-Ongerup,_Western_Australia,_Australia-8.jpg) |
| pick | Tasmanian Native-hen (eBird: Tasmanian Nativehen) | *Tribonyx mortierii* | [22692900](https://www.iucnredlist.org/species/22692900/132063003) | `tanhen1` | Gruiformes · Rallidae | small | AUS | [Tribonyx mortierii 1 - Waterworks Reserve.jpg](https://commons.wikimedia.org/wiki/File:Tribonyx_mortierii_1_-_Waterworks_Reserve.jpg) |
| pick | Superb Lyrebird | *Menura novaehollandiae* | [22703605](https://www.iucnredlist.org/species/22703605/132071218) | `suplyr1` | Passeriformes · Menuridae | small | AUS | [Superb Lyrebird (12947687595).jpg](https://commons.wikimedia.org/wiki/File:Superb_Lyrebird_(12947687595).jpg) |
| alternate for Malleefowl | Plains-wanderer | *Pedionomus torquatus* | [22693049](https://www.iucnredlist.org/species/22693049/212570062) | `plawan1` | Charadriiformes · Pedionomidae | tiny | AUS | [Pedionomus torquatus, South Australia 1.jpg](https://commons.wikimedia.org/wiki/File:Pedionomus_torquatus,_South_Australia_1.jpg) |

Splits (dealer check, continent round):

- **Malleefowl**: dealt (with Papuan Hornbill, Pesquet's Parrot, Tasmanian Native-hen, Superb Lyrebird): diet plants no, young few no, habitat savanna yes, region melanesia no; witness notes: `throat_patch`, `territorial`.
- **Tasmanian Native-hen**: dealt (with Papuan Hornbill, Pesquet's Parrot, Malleefowl, Superb Lyrebird): diet plants no, young few yes, habitat savanna no, region melanesia no; witness notes: `territorial`, `feeds_on_ground`.
- **Superb Lyrebird**: dealt (with Pesquet's Parrot, Raggiana Bird-of-paradise, Malleefowl, Tasmanian Native-hen): diet mixed no, habitat savanna no, region australia-nz yes, young one yes; witness notes: `feeds_on_ground`, `territorial`.
- **Plains-wanderer**: dealt (with Pig-nosed Turtle, Papuan Hornbill, Tasmanian Native-hen, Superb Lyrebird): covering feathers yes, system freshwater no, habitat grassland yes, region melanesia no; no witness note dealt.

#### Outcome (mission `cc-birds-oceania`, 2026-12-08)

Each set took its alternate as a fourth bird (owner, 2026-12-06). All 8 are in the game, ids 93–100 in this order; every anchor holds. Pesquet's Parrot's PNG, trace and profile are on its 2026 assessment ([`A288113599`](https://www.iucnredlist.org/species/22685025/288113599), H39), which superseded the 2017 one linked above. With 15 animals, Oceania now opens as its own place (it played Anywhere under 12).

| Id | Bird | Traced | Countries (range minus `notPresent`) | Trace vs page |
|---|---|---|---|---|
| 93 | Papuan Hornbill | yes | IDN, IDP, PNG | none (SLB traced and listed, but no other animal holds it, so the two-animal rule drops it) |
| 94 | Pesquet's Parrot | yes (2026 map) | IDP, PNG | AUS 15 km² (a park-symbol speck, under the line; `notPresent` `uncertain`) |
| 95 | Raggiana Bird-of-paradise | yes | PNG | Indonesia listed, not traced (the fill stops ~6 km east of the border) |
| 96 | Malleefowl | yes | AUS | none |
| 97 | Tasmanian Native-hen | yes | AUS | none |
| 98 | Superb Lyrebird | yes | AUS | none |
| 99 | Palm Cockatoo | yes | AUS, IDP, PNG | IDN 38 km² (a Seram speck, under the line; `notPresent` `uncertain`) |
| 100 | Plains-wanderer | yes | AUS | none |

- **The hornbill in Asia:** its Moluccas fill (Halmahera, Seram, Buru) is `IDN` by the Indonesia rule (`docs/CONTENT_SOURCES.md`, Rules), so it plays Asia too: Asia 17 → 18 animals, 15 → 16 sets. It is Asia's only bird, so its set fills across classes: Big-headed Turtle, Wallace's Flying Frog, Spiny Hill Turtle, Yangtze Giant Softshell Turtle and the hornbill. Asia's bot row is otherwise unchanged (careful 99%, ★★★ reader 60% → 61%).
- **Older animals:** no country changed (`ranges` rewrote only the 8 new profiles). All 7 older Oceania animals are in a set.
- **Decks dealt** (dealer check on the real profiles, Oceania round; every bird PASS). Oceania holds 8 birds among its 15 animals; **6 of its 11 sets are all birds** (Africa 4 of 24, North America 3 of 12). Birds per set: 4 sets none (all mammals), 1 four, 6 five. Birds share a set only with the Pig-nosed Turtle (Reptilia), and the 6 mammals fill mammal-only sets: birds don't mix with Oceania's other animals.
  - hornbill: hornbill, parrot, Malleefowl, native-hen, cockatoo; deck diet mixed, system freshwater, habitat shrubland, region australia-nz; notes `bare_face`, `throat_patch`, `fruit_eater`;
  - parrot, cockatoo: hornbill, parrot, Malleefowl, lyrebird, cockatoo; deck diet insects, diet mixed, habitat savanna, region melanesia; notes `bare_face`, `throat_patch`, `loud_calls`, `often_in_trees`, `territorial`, `fruit_eater`;
  - Raggiana, lyrebird: parrot, Raggiana, Malleefowl, lyrebird, cockatoo; deck diet mixed, diet plants, habitat savanna, region melanesia; notes `throat_patch`, `loud_calls`, `territorial`, `fruit_eater`;
  - Malleefowl: hornbill, Malleefowl, native-hen, lyrebird, cockatoo; deck diet insects, system freshwater, habitat savanna, region melanesia; notes `throat_patch`, `territorial`, `loud_calls`;
  - native-hen: hornbill, Malleefowl, native-hen, cockatoo, Plains-wanderer; deck system freshwater, habitat savanna, habitat shrubland, region australia-nz; note `loud_calls`;
  - Plains-wanderer: Raggiana, Malleefowl, native-hen, lyrebird, Plains-wanderer; deck diet insects, system freshwater, habitat forest, region melanesia; note `territorial`.
- **Size:** Oceania's band split rose from 0.500 to 0.604 (tiny 0 → 1, small 1 → 7, no `size` 1 → 2: the Malleefowl has no readable tier 1–3 mass, and its published adult weights, about 1.8–2.2 kg (an *Oryx* viability study, via Astra's code review), straddle the 2 kg small/medium edge, so `size` stays out; the native-hen's 1,292.5 g is from Gaspar et al. 2020's appendix, after Astra's code review). No Oceania bird deck deals the size question.
- **False "no"s** (`docs/CONTENT_SOURCES.md#birds`, signs; shipped under H34 = a): 0 on Oceania. 11 listed on Anywhere only (`feeds_on_ground`, held not carried by the Malleefowl and lyrebird, on the Ocellated Turkey's, Gambel's Quail's and Yellow-billed Magpie's notes), 2.2% of Anywhere rounds; 12 universal in Asia (the hornbill shown not fitting the turtles' `toothless` and `eggs_on_land`), 6.7% of Asia's rounds. The native-hen and the lyrebird dropped `feeds_on_ground`, since their own notes showed other ground birds as not fitting.

## The three refused birds

Outcome (mission `cc-birds-listed-ranges`, 2026-12-12). The Red List tracer refused these three birds' maps. The owner took screenshots of their BirdLife DataZone maps, and all three ranges were traced from those (`docs/SHAPEFILE_BEST_PRACTICES.md#from-a-datazone-screenshot`), credited `birdlife_range`; since 2026-12-12 credited to their Red List maps (`iucn_range_traced`, the owner's decision). Every anchor holds, and `notPresent` is empty for all three: each country a trace overlaps is listed as native, extant and resident.

| Id | Bird | Range, km² (parts) | Countries | Trace vs page |
|---|---|---|---|---|
| 115 | Sage Grouse | 773,390 (11) | CAN, USA | none |
| 116 | Kori Bustard | 3,524,912 (5) | AGO, BWA, ETH, KEN, MOZ, NAM, SDS, SOL, TZA, ZAF, ZMB, ZWE | UGA listed, traced 2,980 km², under the line |
| 117 | Great Slaty Woodpecker | 2,534,038 (17) | BGD, BRN, CHN, IDN, IND, KHM, LAO, MMR, MYS, NPL, THA, VNM | PHL (3,302 km²) and BTN (1,572) listed, traced under the line; west Java and Natuna filled on both BirdLife maps, not named in the range text |

- **Near the line (5,000 km²):** the Kori's anchor ZMB (7,052 km²) and the woodpecker's BRN (5,203).
- **Left out of the profiles:** `size` for the Sage Grouse (its sexes fall in different bands), `size`, `lifespan` and `trees` for the woodpecker (not stated), `social` for the Kori (ADW has it alone, in small groups and in flocks).
- **Older animals:** no country changed (`ranges` rewrote only the 3 new profiles), every older animal is still in a set, and South America's and Oceania's sets and balance are unchanged.
- **Decks dealt** (dealer check on the real profiles, continent round; every bird PASS). All-bird sets: Africa 6 of 26, North America 6 of 15, Asia 6 of 22, Anywhere 32 of 83.
  - Sage Grouse: turkey, curassow, quail, magpie, Sage Grouse; deck habitat shrubland, region usa-canada, young many, young one; no note (Anywhere: `territorial`);
  - Kori Bustard: crane, ground-hornbill, woodpecker, goshawk, Kori Bustard; deck diet mixed, system fresh water, habitat desert, region central-africa; notes `feather_crest`, `loud_calls`;
  - Great Slaty Woodpecker: Great Hornbill, trogon, malkoha, Green Peafowl, Great Slaty Woodpecker; deck habitat savanna, habitat shrubland, region southeast-asia, young few; note `often_in_trees`.
- **Look-alikes:** on Anywhere the Kori meets the Great Indian Bustard, and region (and, in one of their two sets, forest) parts them.
- **False "no"s** (`docs/CONTENT_SOURCES.md#birds`, signs; shipped under H34): listed ones in 12.4% of North America's rounds, 8.0% of Asia's, 6.3% of Africa's and 2.7% of Anywhere's, none on a new bird's own mystery.

## Size-band finding

Bands: tiny < 100 g, small ≤ 2 kg, medium ≤ 30 kg, large ≤ 300 kg, huge above (`profiles.ts`). Most birds are tiny or small, so the bands split birds about half as often as they split the 78. "Split" below is 1 − Σp², the chance two random animals differ in band; "with 30 g / 500 g edges" adds those two cuts inside tiny and small, for comparison only.

| Continent | Pool birds | Pool split | Pool split with 30 g / 500 g edges | The 78's split |
|---|---|---|---|---|
| Africa | 804 | 0.40 | 0.68 | 0.74 |
| Asia | 632 | 0.48 | 0.73 | 0.69 |
| North America | 473 | 0.35 | 0.66 | 0.75 |
| South America | 1,450 | 0.32 | 0.61 | 0.63 |
| Oceania | 499 | 0.47 | 0.72 | 0.50 |

- **The list:** 12 of the 30 picks are medium, far more than the pool's 1–4%, because sets were picked to share a band. 1 of the 10 sets spans two bands (3 with the 30 g / 500 g edges); 38 of 75 same-continent pairs differ in band (45 with the edges). Oceania's 6 are all small. The pool figure is the fair one.
- **What carries the deduction:** in the 40 continent rounds the dealer dealt no size question at all (1 in 40 world rounds). The decks asked habitat 52 times, region 30, diet 26, young 25, covering 16, system 8; 14 signs were dealt as witness notes, led by `bare_face` 14, `territorial` 13, `feather_crest` 11 and `fruit_eater` 11.
- **Size is often unaskable for birds:** the dealer deals only questions every suspect answers, and only 16 of the 40 have an account-stated `size` (AVONET's mass isn't a `size` source).
- **Verdict: no band change.** New edges would re-band the 78's 18 tiny and small animals and move the game's balance, for a question the dealer doesn't need for these birds. Revisit after the first bird mission's balance-bot run, if its continent's birds are mostly tiny or small.

## Next

The list is done (the five bird missions, the last `cc-birds-asia`, 2026-12-09, then `cc-birds-listed-ranges`, 2026-12-12): **39 of the 40 birds are in the game**, ids 79–117, each with a traced range. Each set took its alternate as a fourth bird (owner, 2026-12-06).

| Continent | In the game (ids) | Left out |
|---|---|---|
| North America | 8: California Condor 79, Ocellated Turkey 80, Great Curassow 81, Gambel's Quail 82, Yellow-billed Magpie 83, Yellow-naped Amazon 84, Keel-billed Toucan 85, Sage Grouse 115 | none |
| Africa | 8: Grey Crowned Crane 86, Southern Ground-hornbill 87, Ground Woodpecker 88, Southern Yellow-billed Hornbill 89, Cuckoo Roller 90, Shoebill 91, Pale Chanting-goshawk 92, Kori Bustard 116 | none |
| Oceania | 8: Papuan Hornbill 93, Pesquet's Parrot 94, Raggiana Bird-of-paradise 95, Malleefowl 96, Tasmanian Native-hen 97, Superb Lyrebird 98, Palm Cockatoo 99, Plains-wanderer 100 | none |
| South America | 8: Hyacinth Macaw 101, Andean Cock-of-the-rock 102, Grey-breasted Mountain-toucan 103, Northern Screamer 104, Giant Coot 105, Salvin's Curassow 106, Long-wattled Umbrellabird 107, Andean Guan 108 | none |
| Asia | 7: Great Hornbill 109, Great Indian Bustard 110, Red-headed Trogon 111, Blue-bearded Bee-eater 112, Sirkeer Malkoha 113, Green Peafowl 114, Great Slaty Woodpecker 117 | Indian Peafowl |

The **Indian Peafowl** is left out because the tracer refused its Red List map (`unknown layout: frame left edge`: a world map, about 19.8 km per pixel, drawn for its introduced populations). The likeliest way in is the one that worked for the other three: a DataZone screenshot close on its native range. First check that the map's introduced class doesn't read as Resident. Else BirdLife's polygons, on request under its data terms (the owner's call), or a world-page tracer mode with its own accuracy run.

Two faults in the Red List tracer stay unfixed, since no bird now needs them. A mission that fixes either re-traces every placed map and compares, with the accuracy thresholds unchanged:
- **Pale borders** (the Kori Bustard's and the woodpecker's pages): `isBorder` (`scripts/trace/georef.ts:156`) wants a stronger mauve than those pages draw, so only coasts place them. Fix: read each page's own border tint.
- **Ranking** (the Sage Grouse's page): placements are ranked by mean distance alone (`scripts/trace/georef.ts:636`), so a slid one beat the true one, which passes the aspect, inlier and rms checks. Fix: rank by support too. This corrects the outcome above, which blamed the inland frame.

Open questions the bird missions left for the owner:
- **The dealer:** birds fill sets of their own. All-bird sets per continent: South America 7 of 18, Oceania 6 of 11, Asia 6 of 22, Africa 6 of 26, North America 6 of 15; on Anywhere 32 of 83. Where birds mix, it is with amphibians and reptiles; a mammal shares a bird's set only in a set another class seeded (Africa's Addax, South America's Giant Armadillo), and no mammal-seeded set takes a bird.
- **Flightless swimmers** (the Giant Coot holds `swimmer`, not carried) and **migrants** (the game has no seasonal range; every list bird is resident).
- **A class rule for birds** (`docs/CONTENT_SOURCES.md#birds`, class-wide signs): every bird holds `toothless`, `eggs_on_land`, `stands_on_hind_legs`, `walks_upright` and `wings`, which would end the universal false "no"s.
- **BirdLife's data terms** (clause 7) ask for a copy of products published using its data.
