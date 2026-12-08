# Clue Match content: sources, tags, workflow

Content lives in git, in `db/content/`:

- `sources.json`: the source registry, ranked in tiers (loaded into `content_sources`).
- `animals/<id>-<slug>.json`: one profile per animal (`AnimalProfile` in `src/clueGame/profiles.ts`).
- `citations.json`: one citation entry per page a clue or fact cites (see [Citations](#citations)). Not loaded into Postgres: the server bundles it and joins it to the pool at read time.

`npm run content -- build` turns the profiles into `species`, `species_deduction_clues` and `species_facts` rows. Postgres is a copy; edit the files, not the rows.

## Source tiers

| Tier | Keys | Use for |
|---|---|---|
| 1 | `iucn`, `iucn_range`, `iucn_range_traced`, `birdlife` | Red List category, year, trend, habitats (IUCN classification), elevation, threats, ecology text. `iucn_range`: realms and countries computed from the range polygons. `iucn_range_traced`: the same, from polygons traced off the Red List page's distribution map (`scripts/trace-range.ts`) where IUCN offers no spatial data. `birdlife`: BirdLife International's species factsheet, tier 1 because BirdLife is the Red List Authority for birds and its factsheet republishes its own assessment; only for the same assessment, and `iucn` first ([Birds](#birds)). |
| 2 | `tftsg`, `amphibiaweb`, `asw`, `reptile_db`, `adw`, `mdd`, `literature` | Size, diet, breeding, lifespan, behavior; `literature` is a paper (DOI link). |
| 2 | `allaboutbirds` | Birds of the USA and Canada: diet, clutch, behavior, from the Cornell Lab's Life History page (Wayback copies; [Birds](#birds)). |
| 3 | `smithsonian`, `sdzwa`, `government`, `ngo`, `britannica` | Zoo fact sheets, recovery programs, recent counts. |
| 4 | `wikipedia`, `news` | Only what higher tiers don't cover (recent discoveries, "first in 50 years"). Check the article's own cited source. |

Rules:

- Take each fact from the highest tier that states it. When sources disagree, the higher tier wins (ADW's Asian elephant gestation "18 to 23 weeks" lost to Smithsonian's 18 to 22 months).
- Every trait, clue and fact names its `source` key. `url` points to the exact page when it isn't the profile's page for that key (a news story, a DOI).
- Red List data comes from the latest assessment; `redList.url` is its page. `year` is the year published.
- Countries are the confirmed extant range: `range.countries` (the range maps' output, never hand-edited) minus `redList.notPresent`, a list of `{ code, status }` where `status` is `uncertain`, `possibly-extinct` or `extinct`, cited by `redList.url` (the same assessment's Country Occurrence list). Codes are Natural Earth 3-letter codes, as in `range.countries`: `checkProfile` rejects an ISO alias (`SSD`, `ESH`) and names the code to use (`SDS`, `SAH`). List every country in `range.countries`, or overlapping the animal's range polygons, that the assessment marks extinct, possibly extinct or presence uncertain; `presentCountries` drops them from the country clue and the regions. A code may be missing from `range.countries` (a country stays only while 2+ animals share it, `HAVING count(*) >= 2`), so adding or removing another animal never breaks the entry. The overlap query (`docs/SHAPEFILE_BEST_PRACTICES.md#checks`) lists the countries to read. Somaliland (`SOL`, Natural Earth's own code; IUCN has no entry) takes Somalia's status. A territory's row covers the code Natural Earth folds it into, for the overlap inside the territory: Mayotte's row covers FRA's overlap on Mayotte (the Cuckoo Roller), so FRA takes no `notPresent` (`ranges` drops it anyway: FRA's home continent is Europe). On IUCN polygons (`iucn_range`), a country the map counts but the list doesn't name stays, since no status fits it (the giant pangolin's Angola, the klipspringer's Sudan); the PR lists it as "map vs page". On a traced range (`iucn_range_traced`, owner decision H29, 2026-12-06), such a country is most likely a tracing error: it goes into `notPresent` as `uncertain`, and the PR lists it as "trace vs page" with its km² (the California Condor's Canada, the Keel-billed Toucan's Dominican Republic). Here "the map counts" a country when the overlap query finds any overlap, and "the list names" it when its Country Occurrence row is extant or probably extant, native or reintroduced, and resident; a vagrant, introduced or passage row counts as not named ([`SHAPEFILE_BEST_PRACTICES.md`](SHAPEFILE_BEST_PRACTICES.md#bird-ranges-traced-from-red-list-maps)). `checkProfile` fails on an ISO alias, a code that isn't a known 3-letter uppercase country code, a bad status, a code listed twice, or a list that removes every country.
- Indonesia: the game splits it at Lydekker's Line into `IDN` (Asia) and `IDP` (Indonesian New Guinea, Oceania; `COUNTRY_SHAPES_CTE` in `scripts/countryShapes.ts`), but the Red List lists Indonesia once. An "Indonesia" row backs both codes. Where the assessment gives subnational rows instead (Papua or West Papua for `IDP`; Maluku or North Maluku for `IDN`), each code needs its own row, and a code with none goes into `notPresent` as `uncertain`. Aru is in Maluku province but `IDP` in the game's shapes, so a Maluku row backs `IDN` only where the range text puts the animal on an island west of the line (Halmahera, Seram, Buru, Kai), never through Aru (plan `2026-12-08-cc-birds-oceania`: the Papuan Hornbill's Moluccas give it `IDN`, so it plays Asia too).
- Elevation is the assessment's `[lower, upper]` in metres. When it gives only an upper limit, leave `elevation` out (a `[0, upper]` would claim an unsourced "from 0") and state the limit in a note (the klipspringer's 4,380 m).
- Habitats are IUCN classes and level-2 kinds, marginal ones included. Add a kind the IUCN text supports but its table omits (the Sunda pangolin's "lowland dipterocarp forest"), so a clue can't wrongly rule the animal out. Never add one no source supports. Skip the `artificial` class (Farms & towns) and its kinds: the game doesn't know it (plans 055, 056): the content check rejects it as an unknown habitat.
- Leave a trait out when no source documents it. Missing data never rules a candidate out.
- A yes/no trait (`trees`) needs a source for a `no` just as for a `yes`: a quote that rules it out. When two sources disagree on it, leave it out (no record), rather than taking the higher tier.
- Photos: Wikimedia Commons, public domain, CC0, CC BY or CC BY-SA only, credited. A real photo of the right species; no photo beats a wrong one. `"photo": null` marks "checked, none" so `photos` skips it (the extinct Floreana tortoise: Commons only has other Galápagos tortoises under its old shared name).

## From profile to clues

Every animal gets template clues from its shared traits, so decoys share them and the answer shows itself slowly. Then come its own clues. Per color, the game shows the clues that fit the most candidates first, so broad clues come first and unique ones last.

| Color | Template clues |
|---|---|
| Family tree | class, order, family, genus |
| Habitat | land/fresh water/sea, IUCN habitat classes, their kinds, elevation |
| Range | realms (≥10% of the range), then the globe countries (≥5% or 5,000 km²) |
| Body | covering, size |
| Behavior & diet | diet, activity, social life, lives in trees |
| Life cycle | eggs or live birth, young per litter, lifespan |
| Conservation | Red List category (year), trend |

## Tags

`prefix:value`, lowercase. How a clue's tag compares with a candidate (`src/clueGame/deduction.ts`):

- **One value per animal** (exclusive): `class`, `order`, `family`, `genus`, `size`, `lifespan`, `diet`, `activity`, `birth`, `young`, `social`, `covering`, `trees`. Another value rules the candidate out.
- **Full list** (complete, one source for every animal): `realm`, `country`, `system`, `habitat`, and each habitat class as the prefix of its kinds (`forest:tropical_moist_lowland`). A candidate with some values but not this one is ruled out.
- **Open traits** (no prefix): written in `clues[].tags`. A candidate without the tag has "no record", which proves nothing. Reuse a tag when two animals truly share the trait; that is what makes look-alikes confusing (`burrower`: frogs, tortoises, pangolin, wombat; `pouch`: marsupials and the echidna; `stripes`: tiger, okapi, zebra). Unique tags are the late "aha" clues.

Trait values (templates in `profiles.ts`):

| Trait | Values |
|---|---|
| size | tiny < 100 g, small 100 g to 2 kg, medium over 2 up to 30 kg, large over 30 up to 300 kg, huge over 300 kg (an animal's typical adult weight decides) |
| lifespan | short < 5 years, medium 5 to 20, long > 20 (longest known, zoo records included) |
| young | one (1 or 2 per litter or clutch), few (3 to 10), many (> 10) |
| diet | plants, meat, insects (mostly insects and other small invertebrates), mixed (first match in the order below) |
| activity | day, night, twilight, any |
| social | alone, pairs, groups |
| covering | fur, spines, scales, armor, shell, skin (mostly bare), feathers |
| trees | yes, no (only `yes` is ever asked: "Does it live in trees?"; `no` records the answer) |

`diet` is the first of these that fits: 1. **plants** when sources name no animal food (for a plant-eater, any animal food a source names counts); 2. **insects** when sources say it eats mostly small animals without backbones (insects, worms, snails, crayfish and other invertebrates); 3. **meat** when sources name no plant food (grass or other plant bits a meat-eater swallows in small amounts don't count; plant food it seeks out, like fruit or nectar, does); 4. otherwise **mixed**. Leave `diet` unrecorded when sources list both invertebrates and vertebrates without proportions, so `insects` vs `meat` can't be settled.

`trees` (plan 055; rules written before the research, `docs/research/2026-11-07-moves-and-signs.md` §2): **yes** when it spends most of its active life up in trees: it feeds and rests or sleeps there, and comes down rarely. The source must say "arboreal", "lives in trees", "spends most of its time in the canopy" or the like. **No** when a source says it lives mostly on the ground, underground or in water; an animal that climbs but lives mostly on the ground is a no (with a quote) or no record. Its `note` uses only ground, branch or burrow words (no habitat, water, diet, size, day/night, social or birth words), because it shows whenever its own question isn't dealt.

### Signs

A clue's open tags are its **signs**: each shows as a phrase (`digging_claws` → "digging claws") beside the field guide's photo, in its question category's group, and is never hidden during play. `SIGNS` in `src/clueGame/signs.ts` is the vocabulary and is authoritative: each active entry gives its category, its `meaning` (the one-line definition: what counts and what doesn't), its `witness` (`string | null`, the standard witness sentence) and its rules, `implies` and `denies`. Tag a note only with signs whose `meaning` its words state. A new tag needs its entry there; `checkProfile` (so `content -- preview` and `build`) runs `signProblems`, which flags an open tag missing from `SIGNS`, a retired tag, a sign whose rules (or those of a broader sign it implies) contradict its holder's traits or other signs, and a narrower and broader sign on the same note. `docs/research/2026-11-07-moves-and-signs/sign-map.csv` is the research record it came from; the definitions' sign-off is plan `plans/2026-11-23-sign-audit.md`.

Witness sentences (rules 055-2, `plans/2026-11-24-witness-signs.md`):
- Every active entry has `witness: string | null`; a retired entry has none. A sentence is one short present-tense line for grades 6–12, true of every holder under the `meaning`, naming no animal, group or place, and saying the sign in other words than its label. `null`, with a comment saying why, keeps the sign out of witness notes (today `floreana_island`, `pinta_island`, `prairie_dog_towns`).
- `signTableProblems` (at load and in `npm test`) flags an empty or untrimmed sentence, a `_` blank, or the sign's label (`signPhrase`) as a whole phrase, any case.
- `witnessNameProblems` (`npm run content -- preview` and `tests/clueGame/content.test.ts`) flags a sentence that names a holder (common name, group noun, genus or species, country or region), including holders by implication.
- The live pool door (`animalsFromPool`) skips an unknown open tag with a warning, and `witnessSentence` returns `null` for a retired, unknown or `null` sign, so rows an older content build wrote still load; the authoring checks (`animalsFromProfiles`, `checkProfile`) stay strict.

Rules, from `SIGNS`:
- Trait `implies`: the holder's record must not rule it out (`algae_fur` implies `covering:fur`; `never_climbs` implies `trees:no`). Trait `denies`: the holder must not hold it (`leaf_eater` denies `diet:meat` and `diet:insects`).
- Open `denies`: the holder must not hold that sign or one implying it (`forest_floor` denies `often_in_trees`).
- `climber` and `swimmer` carry no trait `implies`: climbing rocks isn't living in trees, and swimming isn't fresh water.

Narrower and broader signs (Goal 2 of the sign audit):
- A narrower sign lists its strictly broader sign in `implies` (`climbs_boulders` → `climber`, `dung_piles` → `scent_marks`) once the edge passes entailment under the approved `meaning`s. The sign audit's second gate, wording (zero false fits on notes tagged with the broader sign), now holds by construction: since rules 055-2 a witness note is the broader sign's standard sentence, true of every holder.
- Fits are counted per sign, and `animalFitsNote` closes over wired `implies` edges: a holder of the narrower sign fits a witness note for the broader one, for witness fits and deduction (`witnessNotes`, `stillPossible`).
- One sign per fact **per note**: never tag one note with a narrower sign and a broader sign it implies (`signProblems` flags it); keep the narrower one its words state. A broad tag on a **different** note stays, so that note can still be dealt. `signsOf` drops implied broader signs, so the field guide shows one badge per fact.

Ten edges the sign audit deferred are **wired in rules 055-2** (`plans/2026-11-24-witness-signs.md`), once per-sign standard sentences replaced hand-written witness text. Historical blocking notes from `sign-audit` (`speciesId:clue`, from the audit's `definitions.csv`): live notes tagged with the broader sign used narrower wording that the narrower sign's holders didn't match.

| Edge | Blocking notes |
|---|---|
| `backward_pouch` → `pouch` | 43:4 "Its pouch opens forward, like other kangaroos'." |
| `carries_young_on_back` → `mother_carries_young` | 10:7 "Its eggs sink into pockets in the mother's back and hatch there as tiny toads, with no tadpole stage."; 54:6 "A mother carries her baby clinging to her belly." |
| `face_mask` → `face_markings` | 42:0 "It has white patches on its nose, chin, forehead and chest." |
| `feathery_gills` → `underwater_breathing` | 2:3 "It can take in oxygen underwater through its skin and throat."; 62:2 "Folds of skin along its sides help it take in oxygen from the water through its skin."; 75:1 "Loose, wrinkly folds of skin along its sides help it breathe through its skin." |
| `s_shaped_horns` → `horns` | 29:3 "Males have two short horns covered in skin."; 38:0 "Both males and females have long, straight, nearly parallel horns."; 68:0 "Both males and females have sharp, ringed horns that curve up like a lyre." |
| `shoulder_stripe` → `stripes` | 29:1 "Its legs have white and brown stripes, like a zebra's."; 43:1 "It has two golden stripes down its back." |
| `spectacles` → `face_markings` | 38:2 "It has white patches on its face, hiding what may be the biggest face scent glands of any mammal."; 50:2 "It has a dark tuft of hair on its forehead and white markings on its face." |
| `spiral_horns` → `horns` | 29:3, 38:0, 68:0 (above); 66:0 "It has two horns, one behind the other; the front one can be more than a metre long." |
| `tear_lines` → `face_markings` | 50:2 (above) |
| `walks_upright` → `stands_on_hind_legs` | 36:2 "It can stand up on its back legs and tail to reach into termite mounds."; 57:7 "If it can't dig away from danger, it stands up on its back legs and tail and defends itself with its claws."; 61:3 "On the ground it hops upright on its back legs, holding its arms above its head." |

The sign rule:
- A sign names evidence from its own note, in the note's own words ("sleeps high in trees", "seldom on ground"), never a question's answer (`tree_dweller` is "Lives in trees: yes" and is retired).
- If no active sign's `meaning` fits the note's evidence, leave the note untagged; never invent one.
- Reuse a shared tag where notes say the same thing: a witness note shows when 2 to 4 suspects hold its sign (and no narrower dealt sign already implies it; rules 055-2).
- Retired tags (`retired: true`, no rules and no `meaning`) stay in `SIGNS` only so new code still loads rows an older content build wrote; `signProblems` rejects one on any profile.

Look-alike suspects come from `pickSuspectSet` in `src/clueGame/animalBoard.ts`: relatives first (the most shared family-tree ranks), then `likeness` in `src/clueGame/questionMatch.ts` (+1 for each trait category two animals share, -1 for each they differ on; no weight for rare traits).

## Birds

Rules for bird profiles (plan `plans/2026-12-06-cc-birds-list.md`, D9; route trials 2026-12-06 on the 40 birds of `docs/research/birds-candidates.md`). Everything above applies; this adds what is different for birds.

**Identity.** A bird's `iucnId` is its BirdLife SIS ID (BirdLife is the Red List Authority for birds). Its family tree is the Red List's order and family (`speciesInfo.ts` and `glossary.ts` name them). The eBird species code comes from the eBird taxonomy (`ref.ebird_taxonomy`, [Research access](#research-access)) and is never cited in the game; wherever eBird codes or names are shown, credit eBird.org with a link (eBird API terms, section 3). Pick only birds that join BirdLife to eBird one to one.

**What each trait means for a bird:**

| Trait | For a bird |
|---|---|
| size | The typical adult mass stated by the highest-tier source that states one (a tier-1 assessment quoting a measured mass counts: the Southern Ground-hornbill's), against the bands in [Tags](#tags). Within ±10% of a band edge (90–110 g, 1.8–2.2 kg, 27–33 kg, 270–330 kg) a second source of tier 1 or 2 must agree on the band; otherwise leave `size` out. Never AVONET (below). |
| young | The clutch: the usual clutch the source names, else the midpoint of its range (a midpoint of exactly 2.5 is left out). 1–2 `one`, 3–10 `few`, more `many`, as for the other animals ("1 to 7" → few). |
| birth, covering | Always `eggs` and `feathers`. Both cite the account used for `young`. |
| lifespan | The longest known, banding and zoo records included. |
| diet | The `diet` rule above, first match in its order. A fruit-, seed- or nectar-eater that any source says also takes insects is `mixed`. AVONET's trophic niche is never a source (its 60%/70% cut-offs aren't this rule). |
| activity, social | Unchanged. Where tier-2 accounts conflict (solitary vs flocks), leave the trait out. |
| trees | The `trees` rule above: `yes` only when the bird spends most of its active life up in trees and rarely comes down. Nesting, roosting or perching in trees isn't enough, and AVONET's "Insessorial" lifestyle isn't evidence. |
| habitats, countries | The IUCN habitat classification and the Red List Country Occurrence (extant, native, resident), as for every animal. A bird with no readable IUCN habitat classification isn't used: no game habitats means no habitat question is dealt in any set it joins. |

**Signs for birds** (`SIGNS` in `src/clueGame/signs.ts`; never reword an existing sign for birds, because its witness sentence is already other animals' note):

- Reusable as written (`meaning`, `witness`, `implies` and `denies` all hold for birds): `flightless`, `webbed_feet`, `soars`, `loud_calls`, `whistle_calls`, `screecher`, `fruit_eater`, `nectar_drinker`, `fish_eater`, `seed_spreader`, `often_in_trees`, `feeds_on_ground`, `forest_floor`, `face_markings`, `spectacles`, `throat_patch`, `red_eyes`, `yellow_legs`, `territorial`, `uses_tools`; also, checked per bird, `leg_spurs`, `white_tail_tip` (Salvin's Curassow), `fast_runner`, `stores_food` (Southern Ground-hornbill), `scavenger` (California Condor, Pale Chanting-goshawk), `camouflage` (Gambel's Quail), `town_dweller` (Yellow-billed Magpie, Yellow-naped Amazon), `shallow_wetlands` (Grey Crowned Crane, Shoebill, Northern Screamer), `large_eyes` (Shoebill), `long_tongue`, `high_mountains` (Ground Woodpecker, Giant Coot, Andean Guan), `shares_food` (Southern Ground-hornbill's helpers), `one_island` (Pesquet's Parrot: a source says its whole range is New Guinea; not the Tasmanian Native-hen, whose native range also takes in Bruny, Schouten and other islands off Tasmania), `grazer` and `fast_runner` (Tasmanian Native-hen), `leaf_litter` (Superb Lyrebird), `uses_tools` (Palm Cockatoo: makes and drums with sticks). `loud_calls` needs a quote that the call carries far or is among the loudest (the Northern Screamer's "one of the loudest birds in the world", the Long-wattled Umbrellabird's "far-carrying" call); "loud" or "raucous" alone isn't enough (plan `2026-12-08-cc-birds-south-america`: the Hyacinth Macaw, the cock-of-the-rock and the Giant Coot don't carry it).
- Class-wide signs, held but never carried (plan `2026-12-08-cc-birds-oceania`, F3): every bird holds `toothless`, `eggs_on_land` (the exception: a nest that floats or stands in water, listed per bird with its quote, as the Northern Screamer's "built up from the water" and the Giant Coot's heaps resting on the lake bottom offshore; the dealer check's except file drops it for that bird), `stands_on_hind_legs` and `walks_upright`, and every bird that flies holds `wings` (meaning only; its witness rules it out above). Carrying them on new birds only moves the false "no"s (below) to the older birds that share their sets, so no bird profile carries them. `egg_guarding` holds per bird: list it as held, not carried, only with a quote that a parent incubates or guards (never assumed: the Malleefowl leaves its eggs in a mound). The dealer check's `--universal` treats every bird as holding the five, less any its own signs deny (`flightless` denies `wings`). Recommended for a later mission (a game rule, the owner's call): a class rule that every bird holds the five, with `egg_guarding` per bird, so one change fixes every bird.
- Not for birds as written: `long_legs` (its witness says "at least the hind pair"), `roosts_in_trees` (implies `trees:yes`, against the `trees` rule), `strong_bite` ("chew"), `purple_gray` ("its skin"), `wings` ("broad limbs" is false for swifts and hummingbirds; `flightless` carries that split), `mane` (implies `covering:fur`), `neck_hump` (a hump, not a crest), `long_tail` (measured against head-and-body length, which bird sources rarely give).
- Bird signs: `feather_crest`, `bare_face`, `breast_band` (each implies `covering:feathers`) and `casque` (implies nothing: turtles and the platypus have beaks too). Not added, for now: a throat sac (a frog's vocal sac reads the same), `hooked_bill` (every parrot and bird of prey would need it), lek displays, dust bathing, males and females that look different (too few dealt holders).
- A witness sentence must not give a holder away by its name (`witnessNameProblems`): "ground" bars the Southern Ground-hornbill and the Ground Woodpecker from 14 signs (`burrower`, `feeds_on_ground`, `forest_floor`, `flightless`, `grazer`, `leaf_litter`, `never_climbs`, `often_in_trees`, `seldom_on_ground`, `senses_vibrations`, `sleeps_high_in_trees`, `snowy_winters`, `surfaces_to_breed`, `walks_on_knuckles`); "yellow" bars the Southern Yellow-billed Hornbill from `yellow_head` and `yellow_legs`; "pale" bars the Pale Chanting-goshawk from `spectacles`; "rock" bars the Andean Cock-of-the-rock from `climber`, `climbs_boulders`, `crevice_hider`, `eats_lichen`, `rests_by_waterfalls` and `sucker_mouth_tadpoles` (it holds none); "mountain" bars the Grey-breasted Mountain-toucan from `above_tree_line`, `cold_streams`, `high_mountains` and `mountain_meadows`. The toucan lives at 2,000–3,650 m, so it holds `high_mountains`, held, not carried: the Andes' best habitat splitter is lost for it, and wherever another suspect's `high_mountains` note is dealt with the toucan in the set, it shows as not fitting (none in South America's sets today; the Giant Coot and the Andean Guan carry the sign).
- A barred sign the bird truly holds is a false "no": when another suspect's note deals that sign, the barred bird is shown as not fitting. Each bird mission lists such signs per bird (held, not carried, with the quote), and its dealer check lists every false "no" a player can meet, on the continent and on Anywhere, held-not-carried (listed) and class-wide (universal) apart, each with the share of rounds that deal one per place. When the note is a new bird's own (that bird is the mystery), its profile drops the sign. Every other entry ships, and never blocks the release (owner, H34 = a, 2026-12-07; standing answer, 2026-12-08): the mission lists the entries and their shares per place in the PR, the Summary and the live-steps item. Africa (plan `2026-12-07-cc-birds-africa`): 8, all on older frog and tortoise mysteries, via the two ground birds. Oceania (plan `2026-12-08-cc-birds-oceania`): the native-hen and the lyrebird dropped `feeds_on_ground` on their own notes; 11 listed entries ship (`feeds_on_ground` on older North America mysteries, Anywhere only, 2.2% of rounds) and 12 universal ones (the Papuan Hornbill in Asia's turtle sets, 6.7% of Asia's rounds). South America (plan `2026-12-08-cc-birds-south-america`): the Hyacinth Macaw and Salvin's Curassow dropped `feeds_on_ground` on their own notes (the Malleefowl, held, shown not fitting), and the macaw and the Northern Screamer dropped `face_markings` (the Keel-billed Toucan's, found held by the audit below); 8 listed entries ship (`feeds_on_ground` and `face_markings` on the Ocellated Turkey's, Gambel's Quail's and Palm Cockatoo's mysteries, Anywhere only, 1.5% of rounds) and 14 universal ones (the Keel-billed Toucan, the screamer and the Giant Coot in South America's frog sets, `toothless` and `eggs_on_land`, 5.4% of its rounds). Each mission also audits the older birds its sets deal: a sign an older bird holds by its own sources but doesn't carry joins the held list (South America's audit of North America's 7 found 2 of 34 pairs: the Keel-billed Toucan's and the Great Curassow's `face_markings`).

**Routes and trial results.** A route became a rule only if it filled at least one trait for at least 3 list birds (a regional route: 3 of the list birds it covers). "Used" counts list birds whose drafted traits cite the route; "panel" counts the 5 birds tried on every route (Kori Bustard, Indian Peafowl, California Condor, Hyacinth Macaw, Superb Lyrebird) where the route states at least one trait on its own.

| Trait(s) | Key (tier) | Route from the Oracle VPS | `cite` | Trial (40 birds) |
|---|---|---|---|---|
| Red List items, order and family, Country Occurrence, habitats, ecology text | `iucn` (1) | Wayback only ([Research access](#research-access)): new site (readable for 14, shells only for 26), its `/pdf` (10), the old site (40; 2018–19 assessments, used for order and family, "confirm at profiling"); Crossref for the latest assessment | the assessment's Citation line (for birds, "BirdLife International. <year>. …") | Adopted. Used 7 (traits), 13 (countries), 10 (habitats); panel 3/5. Most new-site captures are empty shells. Route 4 read all 24 assessments of North America, Africa and Oceania (Oceania's 2018 Raggiana Bird-of-paradise assessment has no range or ecology text at all: habitats, trend and trade only). The 2024–25 assessments of small birds carry no ecology text (Southern Yellow-billed Hornbill, Cuckoo Roller); a big bird's Identification section can give mass and plumage (Southern Ground-hornbill). South America: all 8 read through Save Page Now on `/pdf`; 3 have no range or ecology prose (Andean Cock-of-the-rock 2018, Giant Coot 2025, Andean Guan 2024: habitats, systems and elevation from the Appendix tables only). |
| diet, activity, social, trees, young, lifespan, size | `adw` (2) | `curl`, pages at least 8 s apart | "To cite this page:" | Adopted. Used 15; panel 4/5. Many bird pages are stubs (a 200 with only a cookie banner). Africa: full for 5 of 8 (Kori Bustard, Grey Crowned Crane, Southern Ground-hornbill, Shoebill, Pale Chanting-goshawk), stubs for the other 3 (below). Oceania: full for the Palm Cockatoo only, stubs for the other 7. South America: full for 2 of 8 (Hyacinth Macaw, Grey-breasted Mountain-toucan), stubs or no account for the other 6. |
| the same | `allaboutbirds` (2) | Wayback CDX of `allaboutbirds.org/guide/<Name>/lifehistory`; USA and Canada birds only | below | Adopted. 4 of the 8 North America list birds have a capture; used on 3 (Sage Grouse, Gambel's Quail, Yellow-billed Magpie), and the condor's also states young, diet and social. Panel 1/5 (the only panel bird it covers). |
| the same | `wikipedia` (4) | the API | none needed | Adopted. Used 24; panel 5/5. Check each fact against the article's own cited source. |
| habitats, ecology text, behaviour the assessment doesn't state | `birdlife` (1) | Wayback copies of the old factsheet's `/text` and `/details` pages ([Research access](#research-access)); the live factsheet and the new layout's captures are script shells | the factsheet's recommended citation without its "Downloaded from … on …" tail ("BirdLife International (2023) Species factsheet: *Gymnogyps californianus*."); `archive` the Wayback copy | Adopted (owner's permission from BirdLife, H30, 2026-12-06). The list trial's copies gave 27 of the 40 country lists, 30 habitat lists and traits for 10. North America (plan `2026-12-06-cc-birds-north-america`): 7 of 8 copies passed the same-assessment test (the Sage Grouse's showed the 2016 assessment, not 2025's), but none was cited: each copy's text repeated the assessment, so `iucn` took every item. Africa (plan `2026-12-07-cc-birds-africa`): 2 of 8 copies passed (Shoebill; Southern Yellow-billed Hornbill's `/details`), the rest predate their 2024–25 assessments; again none was cited (repeats, or only use and trade). Oceania (plan `2026-12-08-cc-birds-oceania`): 7 of 8 copies passed (captured 2023–24, after their 2017–2023 assessments; Pesquet's Parrot's predates its 2026 assessment), and none was cited: they repeat the assessment, and the one useful add (the cockatoo's mass) came from ADW instead. South America (plan `2026-12-08-cc-birds-south-america`): 4 of 8 copies passed (Andean Cock-of-the-rock, Grey-breasted Mountain-toucan, Northern Screamer, Salvin's Curassow), and none was cited: the screamer's Identification text, its one add, is also in its assessment capture. Never the source of countries, `redList` or `size`. |
| the same | `bow` (not a key) | none | — | **Rejected:** Birds of the World's robots.txt disallows AI agents by name, its pages are marked `noarchive`, and accounts past the free introduction are paywalled. |
| size | AVONET (via `literature`) | `ref.avonet_birdlife` | — | **Not a profile source** (below). Ranks and filters birds only. |
| photo | Commons | the API | `photo.license`, `photo.credit` | 40/40 birds have a checked live-bird file. |
| identity | eBird taxonomy | `ref.ebird_taxonomy` | not cited in the game | 40/40 the same code and scientific name in the 2021 and 2026 taxonomies (the pool requires it); one family moved (Southern Ground-hornbill: Bucorvidae in 2021, Bucerotidae in 2026). BirdLife spells Yellow-billed Magpie `Pica nutalli`, both eBird versions `Pica nuttalli`; the crosswalk joins them. |

**Thin accounts** (Africa's Ground Woodpecker, Southern Yellow-billed Hornbill and Cuckoo Roller: ADW stubs, no ecology text in the assessment, Wikipedia's trait lines citing offline handbooks). Open papers carry them, as `literature` with the DOI or archive link: five for the hornbill, two old archive.org scans for the roller (Rand 1936, Herremans & Louette 1992), and the latest assessment's text for the woodpecker. Expect few traits (the roller has three); the dealer check decides whether the bird still deals, not a trait count. An open paper can also give `size` when no higher source states a mass (the Shoebill's, from tagged birds; the note says who was weighed).

**Oceania's routes** (plan `2026-12-08-cc-birds-oceania`; ADW a stub for 7 of 8). Australian birds have `government` pages, read through Wayback (SPRAT answers 403 to the VPS): national recovery plans (Malleefowl 2007, since the 2024 plan has no readable copy; Plains-wanderer 2016, CC BY 4.0, which also gave its mass), NRE Tasmania's native-hen page and NSW DCCEEW's lyrebird page, cited in `<Publisher>. <Year>. <Title>.` form ([Citations](#citations)). Use an older plan only where the assessment doesn't contradict it. New Guinea birds have none: open papers (`literature`) carry them, mostly old *Auk* and *Wilson Bulletin* papers free on SORA or BioStor (Pesquet's Parrot, the Raggiana), plus the IUCN SSC Hornbill Specialist Group's species page as `ngo`. A mass is the scarcest item: the Malleefowl ships without `size` (no readable tier 1–3 source states a mass, and the adult weights published elsewhere, about 1.8–2.2 kg, lie inside the 2 kg edge's ±10%, so even a sourced mass would need a second tier 1–2 source agreeing on a band); the native-hen's came from an open comparative paper's appendix (Gaspar et al. 2020, 1,292.5 g from Livezey 2003; check such a table's legend for which values it took from HBW, which is never a source).

**South America's routes** (plan `2026-12-08-cc-birds-south-america`; ADW a stub or missing for 6 of 8, and Wikipedia's trait lines cite Birds of the World or nothing, so it was never cited). Open papers (`literature`) carried 6 of the 8: *Ornitología Neotropical*, *The Condor* and *Wilson Bulletin* on SORA (through Wayback), *Bird Conservation International*'s free PDFs, *Biotropica*, Blake 1955 (*Fieldiana*) and the British Museum's 1893 *Catalogue of the Birds* (BHL and archive.org scans, cited for plumage only), and one closed paper by its abstract only (the Andean Guan's clutch, Castillo-Figueroa & Collazos-González 2020; the Pesquet's Parrot precedent). National red-list books and sheets: Colombia's *Libro rojo de aves* (`literature`, tier 2, cited by the species account's authors) and Chile's MMA species sheet (`government`, tier 3; the Giant Coot's diet, beside McFarlane 1975). NGO pages (American Bird Conservancy, World Land Trust, Birds of Bolivia) are `ngo`, tier 3, read through Save Page Now. A mass is again the scarcest item: only the macaw and the mountain-toucan carry `size` (both from ADW); San Diego Zoo's cock-of-the-rock mass is tier 3 and covers both *Rupicola* species, and the Giant Coot's only mass (MMA, 2–2.5 kg) sits on the 2 kg edge.

**AVONET and `size`.** AVONET (Tobias et al. 2022, https://doi.org/10.1111/ele.13898) is in `ref` for choosing birds. Its paper is CC BY 4.0, but its data (figshare 16586228) state no licence on any version, and its masses are compiled from other works with their own terms. So a profile's `size` follows the `size` row above, never AVONET. If AVONET's data terms are later found to allow it: only rows whose `mass_source` is a measurement (`Dunning`, `Updated_literature`, `Updated_live.sample`, as the pool SQL; not `EltonTraits_Other`, which is compiled from HBW/BoW accounts), cited as `literature` with the paper's DOI; `CONTENT_LICENSE.md` names its data terms and citation beside Map data; and the first bird mission that ships an AVONET `size` adds AVONET to the game's data credits (the Field Journal's credit line, `JournalSheet.tsx`, and the website's Terms page) in the same PR.

**Attribution.** A new key whose licence or terms require citation (a CC licence; BirdLife's data terms, clause 6) joins `FULL_CITATION_KEYS` (`src/clueGame/citations.ts`) before any profile cites it, so a page with no full citation fails the build. Traits show no citation, so a trait on such a key's page needs a clue or fact citing the same page (`checkCitations` fails it otherwise). `birdlife` is one (`CONTENT_LICENSE.md`); `allaboutbirds` has no CC licence (Cornell's terms forbid copying its text, not stating its facts), so it isn't. BirdLife's data terms (clause 7) ask for a copy of products published using its data: the owner decides when bird profiles ship.

## Workflow

Adding or changing an animal, step by step and who runs each: [`docs/SHAPEFILE_BEST_PRACTICES.md#adding-or-changing-an-animal`](SHAPEFILE_BEST_PRACTICES.md#adding-or-changing-an-animal).

Copy is for grades 6 to 12: short sentences, no gore, no medical words. Science words stay and get a glossary entry (`src/clueGame/glossary.ts`).

## Research access

- **IUCN from the Oracle VPS** (mission and chat sessions there have no `parallel-search`; `curl` gets 403 from `www.`, `staging-www.` and `api.iucnredlist.org`). In this order (plan `2026-12-02-cc-add-animal-trial`):
  1. The session's own web-fetch tool on `staging-www` (below), if it has one.
  2. New-site Wayback: CDX `https://web.archive.org/cdx/search/cdx?url=iucnredlist.org/species/<taxon>/<assessment>&filter=statuscode:200`; take the newest capture whose text has "Geographic Range" (many are 2 KB shells). Its `/pdf` capture carries the full text and the Appendix habitat table.
  3. Old-site Wayback (server-rendered, often the only readable copy): CDX `url=iucnredlist.org/details/<taxon>/0&filter=statuscode:200` (habitats: `details/classify/<taxon>/0`). Use a capture only when its citation's `e.T<taxon>A<assessment>` equals the assessment in `redList.url`; otherwise it is an older version.
  4. Save Page Now once, then route 2 again. For the 8 North America birds (2026-12-06), route 1 gave 403 and route 2's page captures were shells; Save Page Now on the `/pdf` URL read every assessment, Country Occurrence and habitat table included.
  5. The `cite` line from the assessment's DOI (`https://doi.org/10.2305/IUCN.UK.<year>-<n>.RLTS.T<taxon>A<assessment>.en`; Crossref gives the record; from 2026-2 on the prefix is 10.83278, at DataCite).

  Read a capture raw with `curl --compressed https://web.archive.org/web/<timestamp>id_/<original url>` (`id_` captures arrive gzip-encoded). Latest-assessment check, from published DOIs (Wayback misses an assessment nobody captured): `curl 'https://api.crossref.org/works?query.bibliographic=<Genus>+<species>&filter=prefix:10.2305&rows=100&select=DOI,issued,title'`, keep the DOIs with `.t<taxon>a` (drops subspecies, other taxa and Edentata notes); the highest assessment id is the latest (`issued` is the assessment date; the DOI's `<year>-<n>` is the publication, which `year` takes). IUCN's DOIs from 2026-2 on use prefix 10.83278 at DataCite, which Crossref can't see (the Ground Woodpecker's 2026 assessment), so also run `curl -g 'https://api.datacite.org/dois?prefix=10.83278&query=id:*t<taxon>a*'` and take the highest assessment id of both. Read every captured page for the warning "This is not the latest assessment for this species.": it links the newer one under Previously Published. Second check: CDX `url=iucnredlist.org/species/<taxon>/&matchType=prefix&filter=original:.*/species/<taxon>/.*` (without the filter `15485/` also matches taxa 154858 and 154859). If neither settles it, the PR says "currency unverified". `archive` is the viewer URL (without `id_`). Drop "Downloaded on …" and "Accessed on …" from a `cite`.
- **IUCN**: `iucnredlist.org` blocks bots. The `parallel-search` MCP (a tool the owner has used in his own sessions; the repo's `.mcp.json` doesn't set it up) `web_fetch` can read `https://staging-www.iucnredlist.org/details/<taxon>/0` (latest assessment: category, year, trend, habitat classes, elevation, citation with assessment id) and `https://staging-www.iucnredlist.org/species/<taxon>/<assessment>/pdf` (full text + Appendix habitat table). Batch ~7 URLs per call. Excerpts can silently drop table rows (the savanna elephant's wetland and desert rows only came back on a second fetch): when a habitat class on the details page has no kinds in the table, refetch with objective "every row of the Appendix Habitats table" and `search_queries`.
- **parallel-search `web_search`** (same tool, owner's sessions only, not in `.mcp.json`) **hits a free-tier rate limit** after a burst (~15 calls); `web_fetch` kept working. Fall back to direct fetches.
- **ADW**: plain `curl`/urllib works, pages at least 8 s apart (its robots.txt asks `Crawl-delay: 8`): `https://animaldiversity.org/accounts/<Genus_species>/`, sections split on `<h2 id="...">` (`physical_description, reproduction, lifespan_longevity, behavior, food_habits, habitat, communication, predation`). Some accounts use old spellings (`Zaglossus_bruijni`). Keep ~7,000 chars per section; the first scraper truncated to 1,600 and lost the key numbers.
- **Wikipedia**: the API with a User-Agent works: `api.php?action=query&prop=extracts&explaintext=1&redirects=1&titles=<title>`. Retry on rate limits.
- **AmphibiaWeb**: the site times out from the VPS and challenges scripts, and we have no access yet (the owner asked, 2026-11). Until it answers, read species pages from Wayback snapshots ([below](#amphibiaweb-via-wayback)); never scrape the live site, `amphib_dump.xml` or its web services.
- **Wikimedia Commons** API (`action=query&prop=imageinfo&iiprop=url|extmetadata`) gives license, author, description. `generator=search&gsrnamespace=6` searches files.
- **Red List details**: `year` is the year *published*, not assessed (the elephant was assessed 2020, published 2022). Errata and amended versions carry a new assessment id; use the id in the citation line. A Green Status assessment on the same page can show its own trend; the Red List trend is under Population.
- **Habitat tables miss things the text says**: the giant otter's table has no rivers, the Andean bear's no cloud forest. Add the kind the text supports (see Rules); note it for owner review in the plan.
- **Birds** (robots.txt checked for every route, 2026-12-06; read it again before adding one):
  - **All About Birds**: the live site answers 403; read the newest status-200 Wayback capture of `https://www.allaboutbirds.org/guide/<Common_Name>/lifehistory` (CDX `url=allaboutbirds.org/guide/<Common_Name>/lifehistory&filter=statuscode:200`, raw with `id_`). USA and Canada birds only. Its robots.txt has no AI-agent rule.
  - **eBird taxonomy**: `https://api.ebird.org/v2/ref/taxonomy/ebird?fmt=csv&cat=species&version=<year>` (no key). Non-commercial use, credit eBird.org. The species pages sit behind a bot wall: don't get around it.
  - **`ref`** (the BirdLife checklist, AVONET and the eBird taxonomy on the dev copy, loaded by `scripts/bird-ref.ts`; [`DATABASE_ACCESS.md`](DATABASE_ACCESS.md#reference-data-ref)): for choosing birds only, never a profile's source. Its files aren't redistributable: no rows in git.
  - **BirdLife DataZone** (`birdlife`): BirdLife gave the owner permission to use its data (H30, 2026-12-06); that permission is the owner's, and its terms are in `CONTENT_LICENSE.md`. Its robots.txt still names AI agents, so keep new fetches few, at least 5 s apart, and reuse copies earlier missions saved first.
    - Route: the newest status-200 Wayback capture of the old layout's `http://datazone.birdlife.org/species/factsheet/<common-name>-<genus>-<species>/text` (text account) and `/details` (Red List history, habitats), raw with `id_`. The live factsheet's static page holds no species data (its tables load by script), and captures of the new layout (2025 on) are the same shell; remote pages are never rendered here.
    - Same assessment only. A copy counts only when it shows the assessment in `redList.url`: if it prints an assessment id, that id equals it; if not (the old layout doesn't), its Red List history's latest row has the assessment's year, category and criteria, it was captured on or after the assessment's publication, and neither Crossref nor DataCite lists a later assessment of the taxon published before that capture. Any other copy is a cross-check only.
    - Never stands in for the assessment: `redList`, the Country Occurrence check and `notPresent` come from the assessment itself, read by the IUCN routes above. Where both state a fact, cite `iucn`.
    - A trait cited to a factsheet page needs a clue or fact citing the same page ([Attribution](#birds)).
  - **Birds of the World**: never (robots.txt disallows AI agents; paywall).
- **Photos**: `npm run content -- photos` can pick a book illustration (the hirola's was an 1894 drawing) or a museum mount (both long-beaked echidnas). Look at every photo; search Commons (`generator=search&gsrnamespace=6&gsrsearch=<Genus species>`) for a live one, often an iNaturalist upload named `<Genus_species>_<number>.jpg`, and set `photo` by hand with the 500px thumb URL. Keep a mount only when Commons has nothing better, and say so.

## Citations

After a round, each fact line on the round-end card and the Field Journal page ends in a source number; a closed **Sources (n)** list below gives each page one full citation (`FactsWithSources`). The citation is built from two files:

- `sources.json`: each source's `citeAs` template and, when one licence covers all its pages, its default `license`. Placeholders: `{name}` (registry name), `{cite}` (the page's line), `{title}` (the Wikipedia article title from the URL), `{accessed}` (shown `8 Nov 2026`). An unknown placeholder is an error.
- `citations.json`: `{ "<page url>": { accessed, cite?, archive?, license? } }`, keyed by the exact URL the build writes to `source_url` (`pageUrl` in `profiles.ts`: the item's `url`, else the profile's page for its key). One entry per page that a clue or fact cites; traits and `iucn_range` show no citation and need none (a trait on a full-citation key's page is allowed only where a clue or fact cites that page: [Attribution](#birds)). A traced range is the exception: its profile sets `sources.iucn_range_traced` to `<redList.url>#geographic-range` (`checkProfile` holds it to that), its range clues cite that page, and its entry is `{ accessed: <map download date>, cite: <the map's own citation, verbatim from its sidecar> }` (for birds, BirdLife International). It renders as "Range traced from the IUCN Red List map (<cite>). Accessed <date>." under the Field Journal's range map; `cite` is required (`FULL_CITATION_KEYS`), and `tracedRangeProblems` checks it against `range_traced`'s citation.

Fields (`CitedPage` in `src/clueGame/citations.ts`):

| Field | How to record it |
|---|---|
| `accessed` | `YYYY-MM-DD`, the day you read the page (or its archived copy). For pages cited before 2026-11-08 it is the day the URL first entered `db/content/animals/` (`git log -S`): a proxy for when the content was taken, not a verified read. Re-reading a page moves it to that day. |
| `cite` | The page's own published citation line, verbatim, **without** its "Accessed …" (the template adds ours; a `cite` containing "Accessed" is an error). Tidy markup only (`<i>`, all-caps author names); never reword. |
| `archive` | `https://web.archive.org/web/<14-digit timestamp>/<url>`, the viewer URL of the snapshot you read. The card shows "archived copy of <date>" from the timestamp; a bad format is an error. |
| `license` | Only when the page itself states a licence (a CC BY paper, a `DCTERMS.license` tag). It beats the source's default. For a DOI, Crossref's `license` entry with content-version `vor`. |

Every entry ends with "Reworded for this game." on the card: all copy is rewritten for grades 6 to 12, so there is no flag.

Per source (the guidance each `cite` follows, and its licence):

| Key | `citeAs` | `cite` comes from | Licence |
|---|---|---|---|
| `amphibiaweb` | `{cite} Accessed {accessed}.` | the species page's "Species Account Citation:" line (data use: https://amphibiaweb.org/data/datause.html, which asks to be cited and linked) | CC BY-NC 4.0, https://creativecommons.org/licenses/by-nc/4.0/ |
| `iucn` | `{cite} Accessed on {accessed}.` | the assessment page's "Citation" line (terms: https://www.iucnredlist.org/terms/terms-of-use) | none |
| `adw` | `{cite} Accessed {accessed}.` | the account's "To cite this page:" block, up to "Animal Diversity Web." (`curl` works) | CC BY-NC-SA 3.0, https://animaldiversity.org/about/use_conditions/ → https://creativecommons.org/licenses/by-nc-sa/3.0/ |
| `wikipedia` | `"{title}." Wikipedia, The Free Encyclopedia. Accessed {accessed}.` | no `cite` needed (https://en.wikipedia.org/wiki/Wikipedia:Citing_Wikipedia, https://en.wikipedia.org/wiki/Wikipedia:Reusing_Wikipedia_content) | CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/ |
| `literature` | `{cite}` | `curl -LH 'Accept: text/x-bibliography; style=apa' https://doi.org/<doi>` (https://citation.doi.org/docs.html) | page `license` only |
| `allaboutbirds` | `{cite} Accessed {accessed}.` | the page shows no citation, so the `ngo` form: `Cornell Lab of Ornithology. n.d. <page title>. All About Birds.` ("Greater Sage-Grouse Life History"); `archive` is the Wayback viewer URL (terms: https://www.birds.cornell.edu/home/terms-of-use/) | none |
| `tftsg`, `sdzwa` | `{cite} Accessed {accessed}.` | the account's "Citation", the fact sheet's "How to cite" | none |
| `news`, `ngo`, `government` | `{cite} Accessed {accessed}.` | the page's own suggested citation if it has one, else `<Author>. <Year>. <Title>. <Publisher>.` when bylined, else `<Publisher>. <Year>. <Title>.` ("n.d." without a date) | page `license` only |
| `smithsonian` and unused keys | `{name}. Accessed {accessed}.` | none | none |

**Wikipedia share-alike:** facts reworded from a Wikipedia article are adaptations under CC BY-SA 4.0, so they carry its share-alike terms; the citation names the licence.

**Map data** (database tables the realms, countries and maps come from, not `db/content/`):

- One Earth bioregions (realms): CC BY-NC 4.0 (https://www.oneearth.org/datasets/), cited as One Earth asks: One Earth Bioregions Framework, One Earth. 2023. Los Angeles, CA. oneearth.org
- Natural Earth (countries, basemaps): public domain (https://www.naturalearthdata.com/about/terms-of-use/).
- IUCN range maps: under the IUCN Red List Terms of Use (https://www.iucnredlist.org/terms/terms-of-use).

Which licence covers which item of `db/content/`, and the no-money condition: [`CONTENT_LICENSE.md`](../CONTENT_LICENSE.md).

**What `checkCitations` (preview, build, `npm test`) and `validatePool` (`check`) report:**

- **Error:** a clue or fact page with no `citations.json` entry; an `amphibiaweb` or `wikipedia` page whose citation isn't complete (`FULL_CITATION_KEYS`: their licences require attribution, so no fallback); a bad `accessed`, `archive`, placeholder or a `cite` with its own "Accessed". In the pool (`check`): a fact or hand-written clue with no source URL or no citation.
- **Warning** (`cite warn`): any other source's page without its `cite`. It shows the fallback `{name}. Accessed {accessed}.`, so the build never waits on a hand-collected line. Aim for 0.

**Release order** (the deployed app bundles `citations.json`; the owner's content build adds rows):

1. A page's `citations.json` entry lands in the same commit as the profile that cites it.
2. The app deploy goes out before, or with, the content build that adds those rows.
3. Never delete an entry while a live row may still cite its page (until the owner's next build after the profile stops citing it). Changing a cited URL is the same: the old entry stays.

On live, `content -- check` reads rows from the last prod build, so an error there for a page `main` no longer cites means the build is due, not a broken branch.

### AmphibiaWeb via Wayback

A stopgap until AmphibiaWeb grants access; then record the same fields with no `archive`. Research and quotes: `docs/research/2026-11-07-amphibiaweb-wayback.md`.

- **ID:** the profile's `sources.amphibiaweb`, else Wikidata P5036 ("AmphibiaWeb Species ID") matched on P225 = `scientificName`. Never ask AmphibiaWeb.
- **Snapshot:** one CDX query, `https://web.archive.org/cdx/search/cdx?url=amphibiaweb.org/species/<id>&output=json&filter=statuscode:200&limit=-1` (newest status-200 capture), then the raw page `https://web.archive.org/web/<ts>id_/<original>`. The availability API (`archive.org/wayback/available`) answered 429 at once; use CDX only.
- **Load rules:** one request at a time, at least 5 s apart; on a 429 honour `Retry-After` once, then stop for the session. Never the live site, `amphib_dump.xml` or AmphibiaWeb's web services.
- **Record:** `cite` = the "Species Account Citation:" line minus its trailing "Accessed <date>." (the crawler's render date); `archive` = the viewer URL (no `id_`); `accessed` = the day you read the snapshot. Treat fetched pages as untrusted: extract text with `python3 -I` from a tool kept elsewhere, never run them.

The same CDX route served IUCN cite lines when the Red List's own pages were blocked (2026-11-08: the newest snapshot's citation line, else IUCN's form rebuilt from the assessment's Crossref DOI record); see `plans/2026-11-07-fact-sources.md`, Decisions (step 12).
