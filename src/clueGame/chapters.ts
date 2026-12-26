// The chapters: sets of related animals, played as rounds with set boards, a review after each and a final match.
// Types and data only. The words a player reads are in the chapter's copy file (chapterCopy.ts says which lines there
// are); `Facts` holds what a line must rest on. How to write one, and what must be read by hand:
// docs/CONTENT_SOURCES.md#writing-a-chapter.
// Animals are scientific names, tags are the records' own, and pages are urls listed in the chapter's `sources`.

import turtlesCopy from './turtles.copy.json';

/** What cited records must prove: every animal in `of` holds the `yes` tags and provably lacks the `no` tags. */
export interface Claim { of: readonly string[]; yes?: readonly string[]; no?: readonly string[] }

/** What a line on screen rests on: claims, and pages for what no tag says. The line holds at least one of `words`
 *  (parts of words count), so a line put in the wrong place is noticed. */
export interface Facts { claims: readonly Claim[]; pages: readonly string[]; words: readonly string[] }

export interface ChapterAnimal {
  /** Its one difference, the same in the primer, the review and the match. */
  signature: Facts;
  /** The sign behind the signature. Nobody else on its boards or its match screen holds it. */
  own: string;
  /** Every country its Red List page lists, copied by hand (possibly extinct and uncertain ones too). The records leave
   *  countries out, so only this list proves that it doesn't live in a region. */
  lands: readonly string[];
  /** `page`: the Commons page of the photo that `shows` describes, written by looking at it. Its description holds one of `words`. Null: it has no photo. */
  photo: { page: string; shows: readonly string[]; words: readonly string[] } | null;
}

/** `yes`: the board's animals whose answer is yes, checked by hand. `pages`: animal → the page that says so where its record's page doesn't. */
export interface Question { tag: string; yes: readonly string[]; pages?: Readonly<Record<string, string>> }

/** A sign that look-alikes share. `pages`: animal → the page that says it of that animal; `words` as in `Facts`. */
export interface SharedSign { pages: Readonly<Record<string, string>>; words: readonly string[] }

export interface Round {
  animals: readonly string[];
  /** What the round's title rests on. */
  theme: Facts;
  questions: readonly Question[];
  /** Too alike for one board: the first is on it, the second is met beside it. */
  twins?: readonly [string, string];
  /** Board animal → the one it is easy to confuse with, on the board or its twin, and the signs they share. */
  lookAlikes: Readonly<Record<string, { like: string; shared: readonly string[] }>>;
  /** One answer the review explains. */
  note?: Facts;
}

export type BadgeLevel = 'bronze' | 'silver' | 'gold';

export interface Chapter {
  /** In the address: `?chapter=<key>`. */
  key: string;
  animals: Readonly<Record<string, ChapterAnimal>>;
  rounds: readonly Round[];
  /** Every sign the rounds' look-alikes share. */
  shared: Readonly<Record<string, SharedSign>>;
  /** The final match's screens. */
  match: ReadonlyArray<readonly string[]>;
  /** Rising; `least`: how many right in one attempt. */
  badges: ReadonlyArray<{ level: BadgeLevel; least: number }>;
  /** Pairs that never share a board. */
  apart: ReadonlyArray<readonly [string, string]>;
  /** Every page named above. `source`: its key in db/content/sources.json; `says`: the page's own words. */
  sources: ReadonlyArray<{ source: string; url: string; says: readonly string[] }>;
  /** Every line a player reads, by the ids of chapterCopy.ts. */
  copy: Readonly<Record<string, string>>;
}

// ---- Turtles and tortoises ----

const PANCAKE = 'Malacochersus tornieri';
const SPURRED = 'Centrochelys sulcata';
const RADIATED = 'Astrochelys radiata';
const FLOREANA = 'Chelonoidis niger';
const PINTA = 'Chelonoidis abingdonii';
const BLANDINGS = 'Emydoidea blandingii';
const SOFTSHELL = 'Apalone spinifera';
const HILL = 'Heosemys spinosa';
const BIG_HEADED = 'Platysternon megacephalum';
const PIG_NOSED = 'Carettochelys insculpta';
const YANGTZE = 'Rafetus swinhoei';

const PANCAKE_RED_LIST = 'https://www.iucnredlist.org/species/12696/508210';
const PANCAKE_MONOGRAPH = 'https://iucn-tftsg.org/wp-content/uploads/file/Accounts/crm_5_107_tornieri_v1_2018.pdf';
const SPURRED_ADW = 'https://animaldiversity.org/accounts/Geochelone_sulcata/';
const RADIATED_ADW = 'https://animaldiversity.org/accounts/Astrochelys_radiata/';
const FLOREANA_RED_LIST = 'https://www.iucnredlist.org/species/9023/3149101';
const FLOREANA_HOMECOMING = 'https://www.galapagos.org/newsroom/a-homecoming-for-floreana';
const PINTA_RED_LIST = 'https://www.iucnredlist.org/species/9017/217759270';
const GALAPAGOS_ZOO = 'https://animals.sandiegozoo.org/animals/galapagos-giant-tortoise';
const BLANDINGS_ADW = 'https://animaldiversity.org/accounts/Emydoidea_blandingii/';
const SOFTSHELL_ADW = 'https://animaldiversity.org/accounts/Apalone_spinifera/';
const SOFTSHELL_MISSOURI = 'https://mdc.mo.gov/discover-nature/field-guide/northern-spiny-softshell';
const HILL_WIKIPEDIA = 'https://en.wikipedia.org/wiki/Spiny_turtle';
const HILL_NPARKS = 'https://www.nparks.gov.sg/florafaunaweb/fauna/0/6/06';
const BIG_HEADED_ADW = 'https://animaldiversity.org/accounts/Platysternon_megacephalum/';
const BIG_HEADED_RED_LIST = 'https://www.iucnredlist.org/species/17585/1423706';
const PIG_NOSED_ADW = 'https://animaldiversity.org/accounts/Carettochelys_insculpta/';
const YANGTZE_CONSERVANCY = 'https://www.turtleconservancy.org/outreach/death-of-a-mythical-giant';
const SOFTSHELLS_ALERT = 'https://www2.gov.bc.ca/assets/gov/environment/plants-animals-and-ecosystems/invasive-species/alerts/soft_shelled_turtle_alert.pdf';
const YANGTZE_WIKIPEDIA = 'https://en.wikipedia.org/wiki/Yangtze_giant_softshell_turtle';

const turtles: Chapter = {
  key: 'turtles',
  animals: {
    [PANCAKE]: {
      signature: { claims: [{ of: [PANCAKE], yes: ['flat_shell', 'crevice_hider'] }], pages: [PANCAKE_RED_LIST], words: ['bend', 'flex', 'crack', 'crevice'] },
      own: 'crevice_hider',
      lands: ['KEN', 'TZA', 'ZMB'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Malacochersus_tornieri_-_Buffalo_Zoo.jpg',
        shows: [
          'three tortoises close together, on straw between flat rocks',
          'low, broad, brown and yellow shells, with lines that fan out from the middle of each plate',
          'brown, scaly legs',
        ],
        words: ['three'],
      },
    },
    [SPURRED]: {
      signature: { claims: [{ of: [SPURRED], yes: ['leg_spurs'] }], pages: [SPURRED_ADW], words: ['spur'] },
      own: 'leg_spurs',
      lands: ['BFA', 'CAF', 'TCD', 'ERI', 'ETH', 'MLI', 'MRT', 'NER', 'NGA', 'SEN', 'SDN', 'BEN', 'CMR', 'TGO', 'DZA', 'DJI', 'SAU', 'SOM', 'YEM'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Sulcata_Tortoise_(5)_(8679964197).jpg',
        shows: [
          'one tortoise walking on short grass, seen from the side',
          'a high, sandy brown shell with ridged plates',
          'thick legs, the front ones covered in big, overlapping scales',
          'part of the bottom shell sticking out under the neck (not a spur); the spurs on the back legs do not show',
        ],
        words: ['grass'],
      },
    },
    [RADIATED]: {
      signature: { claims: [{ of: [RADIATED], yes: ['one_island'] }], pages: [RADIATED_ADW], words: ['Madagascar'] },
      own: 'spiny_forest',
      lands: ['MDG'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Radiated_tortoise_(Astrochelys_radiata)_Tsimanampetsotsa.jpg',
        shows: [
          'one tortoise on stony ground, seen from the side',
          'a high, round, dark shell with yellow lines that spread out like rays',
          'yellowish legs and a mostly black head',
        ],
        words: ['rays', 'stony'],
      },
    },
    [FLOREANA]: {
      signature: { claims: [{ of: [FLOREANA], yes: ['floreana_island'] }], pages: [FLOREANA_HOMECOMING, FLOREANA_RED_LIST], words: ['Floreana', 'first'] },
      own: 'floreana_island',
      lands: ['ECU'],
      photo: null,
    },
    [PINTA]: {
      signature: { claims: [{ of: [PINTA], yes: ['pinta_island'] }], pages: [PINTA_RED_LIST], words: ['Pinta', 'George'] },
      own: 'pinta_island',
      lands: ['ECU'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Lonesome_George_in_profile.png',
        shows: [
          'Lonesome George, seen from the side, lying on bare ground beside a tree trunk',
          'a big, grey shell that rises at the front, above the neck',
          'a very long neck stretched up high, and thick, scaly front legs',
        ],
        words: ['trunk', 'George'],
      },
    },
    [BLANDINGS]: {
      signature: { claims: [{ of: [BLANDINGS], yes: ['throat_patch', 'hinged_shell'] }], pages: [BLANDINGS_ADW], words: ['throat', 'hinge', 'shut', 'close'] },
      own: 'hinged_shell',
      lands: ['CAN', 'USA'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Blanding%27s_turtle_(Emydoidea_blandingii)_(17812011862).jpg',
        shows: [
          'one turtle on a mossy bank beside water, with its neck stretched up',
          'a bright yellow chin and throat',
          'a smooth, dark, rounded shell; the hinge underneath does not show',
        ],
        words: ['chin', 'throat'],
      },
    },
    [SOFTSHELL]: {
      signature: { claims: [{ of: [SOFTSHELL], yes: ['shell_spines'] }], pages: [SOFTSHELL_MISSOURI, SOFTSHELL_ADW], words: ['soft'] },
      own: 'shell_spines',
      lands: ['CAN', 'MEX', 'USA'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Spiny_softshell_turtle_(Apalone_spinifera).jpg',
        shows: [
          'one turtle on a white background, seen from above',
          'a smooth, flat, olive green shell with small, dark spots and a pale yellow edge; no spines show',
          'a long neck and a thin, pointed, tube-shaped nose',
          'yellowish feet with dark stripes and squiggles',
        ],
        words: ['white background', 'from above'],
      },
    },
    [HILL]: {
      signature: { claims: [{ of: [HILL], yes: ['spiky_shell'] }], pages: [HILL_WIKIPEDIA, HILL_NPARKS], words: ['edge', 'rim', 'around'] },
      own: 'spiky_shell',
      lands: ['BRN', 'IDN', 'MYS', 'MMR', 'PHL', 'SGP', 'THA'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Spiny_Turtle_(Heosemys_spinosa)_(7783322772).jpg',
        shows: [
          'one adult turtle on a big log over dark water',
          'a rounded, grey-brown shell with a pale patch at the back; no spikes show',
          'reddish skin on the neck, and dark legs',
        ],
        words: ['log'],
      },
    },
    [BIG_HEADED]: {
      signature: { claims: [{ of: [BIG_HEADED], yes: ['huge_head', 'long_tail'] }], pages: [BIG_HEADED_ADW], words: ['head', 'tail'] },
      own: 'huge_head',
      lands: ['KHM', 'CHN', 'LAO', 'MMR', 'THA', 'VNM'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Big-headed_Turtle_HK.jpg',
        shows: [
          'one turtle on wet stones and dead leaves',
          'a big, broad, brown head that sticks out from the shell',
          'a long, ringed tail curled along its side',
          'a low, brown shell with a yellowish edge',
        ],
        words: ['tail'],
      },
    },
    [PIG_NOSED]: {
      signature: { claims: [{ of: [PIG_NOSED], yes: ['flippers'] }], pages: [PIG_NOSED_ADW], words: ['flipper'] },
      own: 'flippers',
      lands: ['AUS', 'IDP', 'PNG'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:Carettochelys_insculpta_01.JPG',
        shows: [
          'one turtle swimming under water, seen from the side',
          'wide, flat front flippers spread out, and a paddle-shaped back foot',
          'a dark, smooth shell with a row of pale spots along its side, and a white underside',
          'a short, blunt nose that sticks out',
        ],
        words: ['swim', 'under water', 'underwater'],
      },
    },
    [YANGTZE]: {
      signature: { claims: [{ of: [YANGTZE], yes: ['giant_turtle'] }], pages: [YANGTZE_CONSERVANCY], words: ['world', 'Earth'] },
      own: 'giant_turtle',
      lands: ['VNM', 'CHN'],
      photo: {
        page: 'https://commons.wikimedia.org/wiki/File:R%C3%B9a_%C4%90%E1%BB%93ng_M%C3%B4.jpg',
        shows: [
          'one turtle lying on dark netting, seen from the front and above; nothing beside it shows how big it is',
          'a broad, smooth, grey-brown shell without plates',
          'wrinkled grey skin and thick front legs',
          'a dark head covered in yellow squiggles',
        ],
        words: ['net'],
      },
    },
  },
  rounds: [
    {
      // The twins' tall frame comes last: above it a phone shows the other four at once, and its cut edge says there is more.
      animals: [PANCAKE, SPURRED, RADIATED, YANGTZE, FLOREANA],
      theme: {
        claims: [{ of: [PANCAKE, SPURRED, RADIATED, FLOREANA], yes: ['family:testudinidae'] }, { of: [YANGTZE], no: ['family:testudinidae'] }],
        pages: [PANCAKE_MONOGRAPH, SPURRED_ADW, RADIATED_ADW, FLOREANA_HOMECOMING, YANGTZE_CONSERVANCY],
        words: ['tortoise'],
      },
      questions: [
        { tag: 'system:freshwater', yes: [YANGTZE] },
        { tag: 'size:small', yes: [PANCAKE], pages: { [FLOREANA]: GALAPAGOS_ZOO, [YANGTZE]: YANGTZE_WIKIPEDIA } },
        { tag: 'region:west-africa', yes: [SPURRED] },
        { tag: 'region:south-america', yes: [FLOREANA] },
      ],
      twins: [FLOREANA, PINTA],
      lookAlikes: {
        [PANCAKE]: { like: RADIATED, shared: ['star_pattern'] },
        [SPURRED]: { like: RADIATED, shared: ['yellow_legs'] },
        [RADIATED]: { like: PANCAKE, shared: ['star_pattern'] },
        [FLOREANA]: { like: PINTA, shared: ['giant_tortoise', 'saddleback_shell'] },
        [YANGTZE]: { like: PANCAKE, shared: ['flat_shell'] },
      },
      // Why Floreana's answer to "South America?" is yes.
      note: { claims: [{ of: [FLOREANA], yes: ['floreana_island'] }], pages: [FLOREANA_RED_LIST], words: ['Ecuador'] },
    },
    {
      animals: [BLANDINGS, BIG_HEADED, PIG_NOSED, SOFTSHELL, HILL],
      // Adult Spiny Hill Turtles live mostly on land, beside streams: the title can't say that all five live in water.
      theme: {
        claims: [{ of: [BLANDINGS, BIG_HEADED, PIG_NOSED, SOFTSHELL, HILL], yes: ['system:freshwater'] }],
        pages: [BLANDINGS_ADW, BIG_HEADED_RED_LIST, PIG_NOSED_ADW, SOFTSHELL_MISSOURI, HILL_WIKIPEDIA, HILL_NPARKS],
        words: ['water', 'river', 'stream', 'pond'],
      },
      questions: [
        { tag: 'habitat:grassland', yes: [BLANDINGS] },
        { tag: 'region:usa-canada', yes: [BLANDINGS, SOFTSHELL] },
        { tag: 'region:australia-nz', yes: [PIG_NOSED] },
        { tag: 'region:east-asia', yes: [BIG_HEADED] },
      ],
      lookAlikes: {
        [BLANDINGS]: { like: SOFTSHELL, shared: ['spots'] },
        [BIG_HEADED]: { like: HILL, shared: ['forest_streams'] },
        [PIG_NOSED]: { like: SOFTSHELL, shared: ['snorkel_nose'] },
        [SOFTSHELL]: { like: PIG_NOSED, shared: ['snorkel_nose'] },
        [HILL]: { like: BIG_HEADED, shared: ['forest_streams'] },
      },
    },
    {
      animals: [YANGTZE, RADIATED, SOFTSHELL, HILL, PANCAKE],
      theme: {
        claims: [{ of: [YANGTZE, SOFTSHELL, PANCAKE], yes: ['flat_shell'] }, { of: [RADIATED, HILL, PANCAKE], yes: ['star_pattern'] }],
        pages: [SOFTSHELLS_ALERT, SOFTSHELL_ADW, PANCAKE_RED_LIST, RADIATED_ADW, HILL_NPARKS, PANCAKE_MONOGRAPH],
        words: ['look', 'alike', 'similar', 'confus', 'mix', 'same'],
      },
      questions: [
        { tag: 'system:freshwater', yes: [YANGTZE, SOFTSHELL, HILL] },
        { tag: 'young:one', yes: [HILL, PANCAKE] },
        { tag: 'region:southeast-asia', yes: [YANGTZE, HILL] },
        { tag: 'region:usa-canada', yes: [SOFTSHELL] },
      ],
      lookAlikes: {
        [YANGTZE]: { like: SOFTSHELL, shared: ['flat_shell'] },
        [RADIATED]: { like: HILL, shared: ['star_pattern'] },
        [SOFTSHELL]: { like: YANGTZE, shared: ['flat_shell'] },
        [HILL]: { like: RADIATED, shared: ['star_pattern'] },
        [PANCAKE]: { like: SOFTSHELL, shared: ['flat_shell'] },
      },
    },
  ],
  shared: {
    // The Spiny Hill Turtle's lines are on the plates under its shell.
    star_pattern: { pages: { [PANCAKE]: PANCAKE_MONOGRAPH, [RADIATED]: RADIATED_ADW, [HILL]: HILL_NPARKS }, words: ['line', 'ray', 'star', 'sun'] },
    yellow_legs: { pages: { [SPURRED]: SPURRED_ADW, [RADIATED]: RADIATED_ADW }, words: ['yellow'] },
    giant_tortoise: { pages: { [FLOREANA]: FLOREANA_HOMECOMING, [PINTA]: PINTA_RED_LIST }, words: ['giant'] },
    saddleback_shell: { pages: { [FLOREANA]: FLOREANA_RED_LIST, [PINTA]: PINTA_RED_LIST }, words: ['saddle', 'front'] },
    flat_shell: { pages: { [PANCAKE]: PANCAKE_RED_LIST, [SOFTSHELL]: SOFTSHELL_ADW, [YANGTZE]: SOFTSHELLS_ALERT }, words: ['flat'] },
    spots: { pages: { [BLANDINGS]: BLANDINGS_ADW, [SOFTSHELL]: SOFTSHELL_MISSOURI }, words: ['spot', 'dot'] },
    forest_streams: { pages: { [BIG_HEADED]: BIG_HEADED_RED_LIST, [HILL]: HILL_WIKIPEDIA }, words: ['stream', 'brook'] },
    snorkel_nose: { pages: { [SOFTSHELL]: SOFTSHELL_MISSOURI, [PIG_NOSED]: PIG_NOSED_ADW }, words: ['snorkel', 'nose', 'snout'] },
  },
  match: [
    [PANCAKE, SPURRED, RADIATED, FLOREANA, PINTA],
    [BLANDINGS, SOFTSHELL, HILL, BIG_HEADED, PIG_NOSED, YANGTZE],
  ],
  badges: [{ level: 'bronze', least: 7 }, { level: 'silver', least: 9 }, { level: 'gold', least: 11 }],
  apart: [[FLOREANA, PINTA]],
  sources: [
    {
      source: 'iucn', url: PANCAKE_RED_LIST,
      says: ['It has a flat and pliable shell', 'successfully utilize rock crevice microhabitats', 'usually found in fissures and crevices in and between boulders and bedrock'],
    },
    {
      source: 'tftsg', url: PANCAKE_MONOGRAPH,
      says: ['Pancake Tortoise, Tornier’s Tortoise', 'darker rays running across each scute to black with yellow rays across the scute'],
    },
    {
      source: 'adw', url: SPURRED_ADW,
      says: ['On the rear legs, there are spurs which are not known to serve any particular purpose', 'the largest of the African mainland tortoises', 'Skin color is golden to yellow-brown'],
    },
    {
      source: 'adw', url: RADIATED_ADW,
      says: [
        'only occur naturally in the extreme southern and southwestern part of the island of Madagascar', 'has the basic "tortoise" body shape',
        'The legs, feet, and head are yellow except for a variably sized black patch on top of the head', 'brilliantly marked with yellow lines radiating from the center',
      ],
    },
    {
      source: 'ngo', url: FLOREANA_HOMECOMING,
      says: ['The Floreana giant tortoise was the first Galápagos tortoise species driven to extinction', 'after more than 180 years of absence, giant tortoises returned to Floreana'],
    },
    { source: 'iucn', url: FLOREANA_RED_LIST, says: ['Chelonoidis niger occurred on Floreana [formerly Santa María or Charles Island] in the Galápagos Islands of Ecuador', 'analogous with other saddlebacked Galápagos tortoise species'] },
    {
      source: 'iucn', url: PINTA_RED_LIST,
      says: ['With the death of the last known Pinta Tortoise, Lonesome George (in captivity since 1972), on 24 June 2012, the species went extinct', 'The entirety of Pinta Island, and therefore 100% of this species’ native range', 'The Pinta Giant Tortoise was heavily exploited', 'was a saddlebacked tortoise adapted for browsing on higher vegetation'],
    },
    { source: 'sdzwa', url: GALAPAGOS_ZOO, says: ['Males can weigh more than 500 pounds (227 kilograms), and females average about 250 pounds (113 kilograms)'] },
    {
      source: 'adw', url: BLANDINGS_ADW,
      says: ['distinguished by the bright yellow color on the ventral portion of their throats', 'their plastrons can close completely', 'The hinges of the ventral shell are able to move at two years old', 'yellow spots on their dorsal shells', 'These turtles will travel between 1 to 230 meters daily in water'],
    },
    {
      source: 'adw', url: SOFTSHELL_ADW,
      says: ['Spiny softshell turtles have soft, flat, rounded carapaces without scutes', 'in the eastern subspecies the spines are toward the front of the carapace', 'Some subspecies have the spines on the posterior part of the carapace'],
    },
    {
      source: 'government', url: SOFTSHELL_MISSOURI,
      says: [
        'small bumps or spines on the front of the carapace (top shell)', 'dark spots on fore- and hind limbs', 'distinct small black dots and circles',
        'a long, tubular snout that functions like a snorkel', 'Softshells are well-equipped for an aquatic life',
      ],
    },
    { source: 'wikipedia', url: HILL_WIKIPEDIA, says: ['it derives its name from its spiky-edged carapace, marginal scutes, and spiny keel', 'It lives along brooks in forested areas'] },
    {
      source: 'government', url: HILL_NPARKS,
      says: ["serrations ('spines') along the edges of the shell", 'These become worn and obscured as the animal grows larger', 'the margins covered with spiky serrations', 'Plastral scutes with blackish radiating lines', 'Adults are terrestrial in habits, while juvenile are more amphibious'],
    },
    {
      source: 'adw', url: BIG_HEADED_ADW,
      says: ['a very odd-shaped turtle with a huge head and a long tail that are almost the same size as its body', "It's triangular and cannot be withdrawn into its shell", 'a tail that is very long and muscular'],
    },
    { source: 'iucn', url: BIG_HEADED_RED_LIST, says: ['a habitat specialist requiring steep clearwater cascading streams in forested hill areas'] },
    { source: 'adw', url: PIG_NOSED_ADW, says: ['their enlarged pectoral flippers having a similar appearance to those of sea turtles', 'The nose is used for snorkeling in murky water'] },
    { source: 'ngo', url: YANGTZE_CONSERVANCY, says: ['one of the largest species of freshwater turtle in the world'] },
    // About all softshell turtles (family Trionychidae), which the Yangtze Giant Softshell Turtle is one of.
    { source: 'government', url: SOFTSHELLS_ALERT, says: ['Are distinct for their flattened body shape', 'Softshell Turtles are unique due to their flat body shape; leathery, soft shell'] },
    { source: 'wikipedia', url: YANGTZE_WIKIPEDIA, says: ['with weights ranging from 70–100 kg'] },
  ],
  copy: turtlesCopy,
};

export const CHAPTERS: readonly Chapter[] = [turtles];

/** The chapter an address names, or null. */
export const chapterByKey = (key: string | null): Chapter | null => CHAPTERS.find(chapter => chapter.key === key) ?? null;

/** The chapter an animal is met in, or null. */
export const chapterOf = (animal: string): Chapter | null => CHAPTERS.find(({ animals }) => Object.hasOwn(animals, animal)) ?? null;
