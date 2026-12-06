// The bird list's signs (plan 2026-12-06-cc-birds-list, D12). Written down first, the ways they could break:
//  S1 A1's active count isn't 202 + 4, or signTableProblems flags a new entry: a missing field; a witness equal to the
//     label or untrimmed; a null witness (none of the four needs one).
//  S2 A sign the list gives a bird, new or reused, gets a signProblems or witnessNameProblems complaint on a synthetic
//     profile of that bird (its name, Latin name, order, family, Aves, feathers, eggs, anchor countries): for example, a
//     witness that says "bird", uses a group noun from speciesInfo.ts, or names a place.
//  S3 A feather sign on a fur-covered mammal isn't flagged.
//  S4 A new implies edge doesn't close through heldSigns.
//  S5 The bill sign (casque) implies a covering or a class, so it's flagged on a turtle or a furred mammal (the platypus
//     has a beak too).
// LIST is the 30 picks and 10 alternates (docs/research/birds-candidates.md) with the signs their sources state, so a
// swap to an alternate is already checked. The Southern Ground-hornbill lacks feeds_on_ground: that witness says
// "ground", which its name gives away (S2), and existing signs are never reworded. Countries are each bird's anchors in the game's codes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIGNS, heldSigns, signProblems, signTableProblems, type ActiveSignEntry } from '@/clueGame/signs';
import { profileClues, type AnimalProfile } from '@/clueGame/profiles';
import { witnessNameProblems } from '@/clueGame/questionMatchContent';
import { countryName } from '@/clueGame/regions';
import { profiles } from './contentPool';

const FEATHER_SIGNS = ['bare_face', 'breast_band', 'feather_crest'];
const BILL_SIGNS = ['casque'];
const NEW_SIGNS = [...FEATHER_SIGNS, ...BILL_SIGNS];

/** [common name, scientific name, order, family, anchor countries, signs] */
const LIST: ReadonlyArray<readonly [string, string, string, string, string, string]> = [
  ['Kori Bustard', 'Ardeotis kori', 'Otidiformes', 'Otididae', 'AGO BWA ETH KEN MOZ NAM SDN SDS SOM TZA UGA ZAF ZMB ZWE', 'feeds_on_ground yellow_legs loud_calls feather_crest'],
  ['Grey Crowned Crane', 'Balearica regulorum', 'Gruiformes', 'Gruidae', 'AGO BDI BWA COD KEN MOZ MWI NAM RWA SDS TZA UGA ZAF ZMB ZWE', 'throat_patch face_markings territorial often_in_trees feather_crest bare_face'],
  ['Southern Ground-hornbill', 'Bucorvus leadbeateri', 'Bucerotiformes', 'Bucerotidae', 'AGO BDI BWA COD KEN MOZ MWI NAM RWA SWZ TZA UGA ZAF ZMB ZWE', 'loud_calls territorial face_markings throat_patch casque bare_face'],
  ['Shoebill', 'Balaeniceps rex', 'Pelecaniformes', 'Balaenicipitidae', 'CAF COD RWA SDN SDS TZA UGA ZMB', 'fish_eater soars territorial feather_crest'],
  ['Ground Woodpecker', 'Geocolaptes olivaceus', 'Piciformes', 'Picidae', 'SWZ ZAF', 'loud_calls'],
  ['Southern Yellow-billed Hornbill', 'Tockus leucomelas', 'Bucerotiformes', 'Bucerotidae', 'AGO BWA MOZ MWI NAM SWZ ZAF ZMB ZWE', 'feeds_on_ground territorial loud_calls casque'],
  ['Cuckoo Roller', 'Leptosomus discolor', 'Leptosomiformes', 'Leptosomidae', 'MDG', 'face_markings'],
  ['Pale Chanting-goshawk', 'Melierax canorus', 'Accipitriformes', 'Accipitridae', 'AGO BWA NAM ZAF ZWE', 'territorial whistle_calls'],
  ['Indian Peafowl', 'Pavo cristatus', 'Galliformes', 'Phasianidae', 'BGD BTN IND LKA NPL', 'screecher territorial feeds_on_ground face_markings feather_crest bare_face leg_spurs'],
  ['Great Hornbill', 'Buceros bicornis', 'Bucerotiformes', 'Bucerotidae', 'BGD BTN CHN IDN IND KHM LAO MMR MYS NPL THA VNM', 'fruit_eater seed_spreader often_in_trees casque white_tail_tip'],
  ['Great Indian Bustard', 'Ardeotis nigriceps', 'Otidiformes', 'Otididae', 'IND', 'loud_calls feather_crest breast_band'],
  ['Green Peafowl', 'Pavo muticus', 'Galliformes', 'Phasianidae', 'CHN IDN KHM LAO MMR THA VNM', 'loud_calls territorial face_markings feather_crest'],
  ['Red-headed Trogon', 'Harpactes erythrocephalus', 'Trogoniformes', 'Trogonidae', 'BGD BTN CHN IDN IND KHM LAO MMR MYS NPL THA VNM', 'breast_band bare_face'],
  ['Blue-bearded Bee-eater', 'Nyctyornis athertoni', 'Coraciiformes', 'Meropidae', 'BGD BTN CHN IND KHM LAO MMR NPL THA VNM', 'throat_patch'],
  ['Sirkeer Malkoha', 'Taccocua leschenaultii', 'Cuculiformes', 'Cuculidae', 'BGD BTN IND LKA NPL', 'feeds_on_ground bare_face white_tail_tip'],
  ['Great Slaty Woodpecker', 'Mulleripicus pulverulentus', 'Piciformes', 'Picidae', 'BGD BRN BTN CHN IDN IND KHM LAO MMR MYS NPL THA VNM', 'often_in_trees'],
  ['California Condor', 'Gymnogyps californianus', 'Cathartiformes', 'Cathartidae', 'MEX USA', 'soars territorial bare_face'],
  ['Ocellated Turkey', 'Meleagris ocellata', 'Galliformes', 'Phasianidae', 'BLZ GTM MEX', 'feeds_on_ground forest_floor face_markings bare_face leg_spurs'],
  ['Great Curassow', 'Crax rubra', 'Galliformes', 'Cracidae', 'BLZ CRI GTM HND MEX NIC PAN', 'fruit_eater feeds_on_ground forest_floor feather_crest'],
  ['Sage Grouse', 'Centrocercus urophasianus', 'Galliformes', 'Phasianidae', 'CAN USA', 'feeds_on_ground territorial face_markings throat_patch'],
  ["Gambel's Quail", 'Callipepla gambelii', 'Galliformes', 'Odontophoridae', 'MEX USA', 'feeds_on_ground face_markings feather_crest'],
  ['Yellow-billed Magpie', 'Pica nutalli', 'Passeriformes', 'Corvidae', 'USA', 'feeds_on_ground bare_face stores_food'],
  ['Yellow-naped Amazon', 'Amazona auropalliata', 'Psittaciformes', 'Psittacidae', 'CRI GTM HND MEX NIC', 'territorial bare_face'],
  ['Keel-billed Toucan', 'Ramphastos sulfuratus', 'Piciformes', 'Ramphastidae', 'BLZ CRI GTM HND MEX NIC PAN', 'often_in_trees fruit_eater seed_spreader loud_calls throat_patch bare_face'],
  ['Hyacinth Macaw', 'Anodorhynchus hyacinthinus', 'Psittaciformes', 'Psittacidae', 'BOL BRA PRY', 'fruit_eater seed_spreader feeds_on_ground screecher face_markings uses_tools bare_face'],
  ['Andean Cock-of-the-rock', 'Rupicola peruvianus', 'Passeriformes', 'Cotingidae', 'BOL COL ECU PER VEN', 'fruit_eater seed_spreader feather_crest'],
  ['Grey-breasted Mountain-toucan', 'Andigena hypoglauca', 'Piciformes', 'Ramphastidae', 'COL ECU PER', 'fruit_eater seed_spreader often_in_trees bare_face'],
  ['Long-wattled Umbrellabird', 'Cephalopterus penduliger', 'Passeriformes', 'Cotingidae', 'COL ECU', 'fruit_eater feather_crest'],
  ['Northern Screamer', 'Chauna chavaria', 'Anseriformes', 'Anhimidae', 'COL VEN', 'loud_calls throat_patch face_markings territorial feather_crest bare_face'],
  ['Giant Coot', 'Fulica gigantea', 'Gruiformes', 'Rallidae', 'ARG BOL PER', 'territorial'],
  ["Salvin's Curassow", 'Mitu salvini', 'Galliformes', 'Cracidae', 'COL ECU PER', 'fruit_eater feeds_on_ground feather_crest white_tail_tip'],
  ['Andean Guan', 'Penelope montagnii', 'Galliformes', 'Cracidae', 'BOL COL ECU PER VEN', ''],
  ['Papuan Hornbill', 'Rhyticeros plicatus', 'Bucerotiformes', 'Bucerotidae', 'PNG', 'fruit_eater often_in_trees loud_calls throat_patch casque bare_face'],
  ["Pesquet's Parrot", 'Psittrichas fulgidus', 'Psittaciformes', 'Psittacidae', 'PNG', 'fruit_eater bare_face'],
  ['Raggiana Bird-of-paradise', 'Paradisaea raggiana', 'Passeriformes', 'Paradisaeidae', 'PNG', 'fruit_eater seed_spreader throat_patch'],
  ['Palm Cockatoo', 'Probosciger aterrimus', 'Psittaciformes', 'Cacatuidae', 'AUS PNG', 'often_in_trees fruit_eater seed_spreader loud_calls whistle_calls screecher face_markings territorial uses_tools feather_crest'],
  ['Malleefowl', 'Leipoa ocellata', 'Galliformes', 'Megapodiidae', 'AUS', 'throat_patch territorial'],
  ['Tasmanian Native-hen', 'Tribonyx mortierii', 'Gruiformes', 'Rallidae', 'AUS', 'flightless red_eyes territorial screecher feeds_on_ground fast_runner'],
  ['Superb Lyrebird', 'Menura novaehollandiae', 'Passeriformes', 'Menuridae', 'AUS', 'feeds_on_ground territorial'],
  ['Plains-wanderer', 'Pedionomus torquatus', 'Charadriiformes', 'Pedionomidae', 'AUS', ''],
];

const words = (text: string) => text.split(' ').filter(Boolean);
const note = (tag: string) => ({ category: 'morphology' as const, text: 'A sourced note.', tags: [tag], source: 'iucn' });
/** A profile's trait record, as checkProfile builds it. */
const recordOf = (profile: AnimalProfile) => new Set(profileClues(profile).flatMap(clue => clue.tags));
const problemsOf = (profile: AnimalProfile) => signProblems(profile.clues, recordOf(profile));

/** A synthetic list bird: the first profile, with the bird's names, family tree, feathers, eggs, anchors and signs. */
const birdOf = ([commonName, scientificName, order, family, countries, signs]: (typeof LIST)[number]): AnimalProfile => {
  const profile = structuredClone(profiles[0]);
  Object.assign(profile, {
    commonName, scientificName,
    taxonomy: { class: 'Aves', order, family, genus: scientificName.split(' ')[0] },
    systems: ['terrestrial'], habitats: [], elevation: undefined,
    redList: { ...profile.redList, notPresent: undefined },
    range: { realms: [], countries: words(countries).map(code => ({ code, name: countryName(code) ?? assert.fail(`${commonName}: no name for ${code}`) })) },
    traits: { covering: { value: 'feathers', source: 'iucn' }, birth: { value: 'eggs', source: 'iucn' } },
    clues: words(signs).map(note),
  });
  return profile;
};
/** A real profile of the 78, with one more note holding `tag`. */
const withSign = (match: (profile: AnimalProfile) => boolean, tag: string): AnimalProfile => {
  const profile = structuredClone(profiles.find(match) ?? assert.fail('no such profile'));
  profile.clues.push(note(tag));
  return profile;
};
const active = (tag: string) => SIGNS[tag] as ActiveSignEntry;
const furred = (profile: AnimalProfile) => profile.traits.covering?.value === 'fur';

test('S1: the four bird signs are active, complete and clean', () => {
  assert.deepEqual(signTableProblems(SIGNS), []);
  for (const tag of NEW_SIGNS) {
    const entry = SIGNS[tag] as ActiveSignEntry | undefined;
    assert.ok(entry && !entry.retired, `${tag} is missing or retired`);
    assert.equal(entry.category, 'body', tag);
    assert.ok(entry.meaning.trim().endsWith('.') && entry.meaning.length > 40, `${tag}: meaning too thin`);
    assert.ok(typeof entry.witness === 'string', `${tag}: needs a witness sentence`);
  }
  for (const tag of FEATHER_SIGNS) assert.deepEqual(active(tag).implies, ['covering:feathers'], tag);
  for (const tag of BILL_SIGNS) assert.deepEqual([active(tag).implies, active(tag).denies], [undefined, undefined], tag);
});

test('S2: every sign the list gives a bird passes the sign rules and names no group or place of that bird', () => {
  assert.equal(LIST.length, 40);
  const held = new Set(LIST.flatMap(row => words(row[5])));
  assert.deepEqual(NEW_SIGNS.filter(tag => !held.has(tag)), [], 'a new sign no list bird holds');
  for (const row of LIST) {
    const bird = birdOf(row);
    assert.deepEqual(problemsOf(bird), [], bird.commonName);
    assert.deepEqual(witnessNameProblems([bird]), [], bird.commonName);
  }
});

test('S3: each feather sign is flagged on a fur-covered mammal', () => {
  for (const tag of FEATHER_SIGNS) {
    const problems = problemsOf(withSign(furred, tag));
    assert.ok(problems.some(problem => problem.includes(tag) && problem.includes('covering')), `${tag}: ${problems.join('; ') || 'no problem'}`);
  }
});

test('S4: each new sign holds itself and every open sign it implies', () => {
  for (const tag of NEW_SIGNS) {
    const open = (active(tag).implies ?? []).filter(target => !target.includes(':'));
    const closure = heldSigns([tag]);
    assert.ok(closure.has(tag), tag);
    assert.deepEqual(open.filter(target => !closure.has(target)), [], tag);
  }
});

test('S5: the bill sign is clean on a turtle and on a furred mammal', () => {
  for (const tag of BILL_SIGNS) {
    assert.deepEqual(problemsOf(withSign(profile => profile.commonName === "Blanding's Turtle", tag)), [], `${tag} on a turtle`);
    assert.deepEqual(problemsOf(withSign(furred, tag)), [], `${tag} on a furred mammal`);
  }
});
