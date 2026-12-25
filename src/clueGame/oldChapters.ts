// The chapters: sets of related animals with one lesson, each with its review page and quiz. Types and data only.
// A line states what its words need (`claims`) and names the pages that say the rest (`pages`); checkChapter
// (oldChapterRules.ts) proves the claims from the records. What it can't check: docs/CONTENT_SOURCES.md#writing-a-chapter.
// Animals are scientific names, tags are the records' own, and pages are urls listed in the chapter's `sources`.

/** What cited records must prove: every animal in `of` holds the `yes` tags and provably lacks the `no` tags. */
export interface Claim { of: readonly string[]; yes?: readonly string[]; no?: readonly string[] }
/** Words on screen with all they rest on: claims, and pages for what no tag says. */
export interface Line { text: string; claims: readonly Claim[]; pages: readonly string[] }
/** Proved of the right option, and its opposite proved of every other one. */
export interface Decider { tag: string; is: 'yes' | 'no' }

export interface QuizQuestion {
  ask: string;
  right: string;
  wrong: readonly string[];
  answer: Decider;
  /** Proved yes of every option: what `ask` says of them all. */
  premise: readonly string[];
  /** A second step, "How can you tell?". A wrong reason is true of every option (proved). */
  reasons?: { right: Decider & { text: string; pages: readonly string[] }; wrong: ReadonlyArray<{ tag: string; text: string }> };
  /** No names before the answer, only photos. `page`: the Commons page of the photo that `alt` describes. */
  photosOnly?: Readonly<Record<string, { page: string; alt: string }>>;
  /** Shown after the answer. */
  why: Line;
}

export interface Chapter {
  /** In the address: `?chapter=<key>`. */
  key: string;
  name: string;
  /** For narrow places. */
  shortName: string;
  animals: readonly string[];
  /** Every set asks at least one of these. */
  lesson: readonly string[];
  points: readonly Line[];
  chart: { columns: ReadonlyArray<{ label: string; tag: string }>; rows: ReadonlyArray<{ label: string; animals: readonly string[] }> };
  quiz: readonly QuizQuestion[];
  /** A page's word that a whole group lacks a sign: records never say that a sign is missing. */
  groupNoes: ReadonlyArray<{ group: string; tag: string; page: string }>;
  /** Every page used above. `source`: its key in db/content/sources.json; `says`: its words the chapter relies on. */
  sources: ReadonlyArray<{ source: string; url: string; says: string }>;
}

// ---- Turtles and tortoises ----

const PANCAKE = 'Malacochersus tornieri';
const SPURRED = 'Centrochelys sulcata';
const RADIATED = 'Astrochelys radiata';
const PIG_NOSED = 'Carettochelys insculpta';
const SOFTSHELL = 'Apalone spinifera';
const HILL = 'Heosemys spinosa';
const BIG_HEADED = 'Platysternon megacephalum';
const TORTOISES = [PANCAKE, SPURRED, RADIATED, 'Chelonoidis niger', 'Chelonoidis abingdonii'];
const OTHER_SIX = [PIG_NOSED, SOFTSHELL, HILL, BIG_HEADED, 'Emydoidea blandingii', 'Rafetus swinhoei'];

const ADW_TORTOISES = 'https://animaldiversity.org/accounts/Testudinidae/';
const ADW_POND_TURTLES = 'https://animaldiversity.org/accounts/Emydidae/';
const SAN_DIEGO_ZOO = 'https://animals.sandiegozoo.org/animals/turtle-and-tortoise';
const INDIANA_BOX_TURTLE = 'https://www.in.gov/dnr/fish-and-wildlife/wildlife-resources/animals/eastern-box-turtle';
const SMITHSONIAN_PANCAKE = 'https://nationalzoo.si.edu/animals/african-pancake-tortoise';

const turtles: Chapter = {
  key: 'turtles',
  name: 'Turtles and tortoises',
  shortName: 'Turtles',
  animals: [...TORTOISES, ...OTHER_SIX],
  lesson: ['system:freshwater'],
  points: [
    {
      text: 'All eleven belong to one order: a shell, no teeth, and eggs laid on land.',
      claims: [{ of: [...TORTOISES, ...OTHER_SIX], yes: ['order:testudines', 'covering:shell', 'toothless', 'eggs_on_land'] }],
      pages: [SAN_DIEGO_ZOO],
    },
    {
      text: 'Tortoises are one family of land animals with unwebbed feet. The other six here live in or beside fresh water, and their feet are webbed.',
      claims: [
        { of: TORTOISES, yes: ['family:testudinidae', 'system:terrestrial'], no: ['system:freshwater', 'webbed_feet'] },
        { of: OTHER_SIX, yes: ['system:freshwater', 'webbed_feet'], no: ['family:testudinidae'] },
      ],
      pages: [ADW_TORTOISES, SAN_DIEGO_ZOO],
    },
    {
      text: "A flat shell doesn't make a water turtle: the Pancake Tortoise has one. Living on land doesn't make a tortoise: the Eastern Box Turtle, which isn't in the game, does too.",
      claims: [{ of: [PANCAKE], yes: ['flat_shell', 'family:testudinidae'], no: ['system:freshwater'] }],
      pages: [SMITHSONIAN_PANCAKE, INDIANA_BOX_TURTLE, ADW_POND_TURTLES],
    },
  ],
  chart: {
    columns: [
      { label: 'Lives in fresh water?', tag: 'system:freshwater' },
      { label: 'Webbed feet?', tag: 'webbed_feet' },
      { label: 'Flat shell', tag: 'flat_shell' },
    ],
    rows: [
      { label: 'Tortoises (5)', animals: TORTOISES },
      { label: 'The other six', animals: OTHER_SIX },
    ],
  },
  quiz: [
    {
      ask: 'Which of these is a tortoise, and how can you tell?',
      right: SPURRED,
      wrong: [PIG_NOSED, SOFTSHELL],
      answer: { tag: 'family:testudinidae', is: 'yes' },
      premise: [],
      reasons: {
        // The photo shows the legs; ADW says it of the whole family, so the family is what decides.
        right: { text: "Its back legs are thick, like an elephant's.", tag: 'family:testudinidae', is: 'yes', pages: [ADW_TORTOISES] },
        wrong: [
          { text: 'It has a shell.', tag: 'covering:shell' },
          { text: 'It lays its eggs on land.', tag: 'eggs_on_land' },
        ],
      },
      photosOnly: {
        [SPURRED]: {
          page: 'https://commons.wikimedia.org/wiki/File:Sulcata_Tortoise_(5)_(8679964197).jpg',
          alt: 'On grass, seen from the side: a high, sandy brown shell and thick, scaly legs.',
        },
        [PIG_NOSED]: {
          page: 'https://commons.wikimedia.org/wiki/File:Carettochelys_insculpta_01.JPG',
          alt: 'Swimming: a smooth, dark shell, a pale underside, and wide, flat paddles for legs.',
        },
        [SOFTSHELL]: {
          page: 'https://commons.wikimedia.org/wiki/File:Spiny_softshell_turtle_(Apalone_spinifera).jpg',
          alt: 'Seen from above: a smooth, olive shell with dark spots, a long neck, and small, striped feet.',
        },
      },
      why: {
        text: 'A shell and eggs on land are true of all three. Thick back legs suit life on land. The other two have webbed feet, for swimming.',
        claims: [{ of: [PIG_NOSED, SOFTSHELL], yes: ['webbed_feet'] }],
        pages: [ADW_TORTOISES, SAN_DIEGO_ZOO],
      },
    },
    {
      ask: 'Which of these also lives in fresh water?',
      right: HILL,
      wrong: [RADIATED, SPURRED],
      answer: { tag: 'system:freshwater', is: 'yes' },
      premise: ['system:terrestrial'],
      why: {
        text: 'The other two are tortoises, and all tortoises live on land.',
        claims: [{ of: [RADIATED, SPURRED], yes: ['family:testudinidae'] }],
        pages: [ADW_TORTOISES],
      },
    },
    {
      ask: 'All three have flat shells. Which one lives only on land?',
      right: PANCAKE,
      wrong: [BIG_HEADED, SOFTSHELL],
      answer: { tag: 'system:freshwater', is: 'no' },
      premise: ['flat_shell', 'system:terrestrial'],
      why: {
        text: "It's a tortoise, and all tortoises live on land.",
        // "Only on land" rules out the sea too; `answer` rules out fresh water.
        claims: [{ of: [PANCAKE], yes: ['family:testudinidae'], no: ['system:marine'] }],
        pages: [ADW_TORTOISES],
      },
    },
  ],
  groupNoes: [{ group: 'family:testudinidae', tag: 'webbed_feet', page: ADW_TORTOISES }],
  sources: [
    {
      source: 'adw', url: ADW_TORTOISES,
      says: '"All are terrestrial and inhabit warm areas"; "Adaptations for terrestrial life include thick, elephantine rear legs, short, web-less feet"',
    },
    {
      source: 'sdzwa', url: SAN_DIEGO_ZOO,
      says: '"they are in the taxonomic order called Chelonia"; "turtles are the only ones that also have a shell"; "Turtles and tortoises don’t have teeth"; "All turtles and tortoises lay eggs, which they bury in soil, sand, or vegetation"; "Tortoises do not have webbed feet"; "Turtles tend to have webbed feet for swimming"',
    },
    {
      source: 'adw', url: ADW_POND_TURTLES,
      says: '"are terrestrial (Terrapene, except T. coahuila)"; "The Emydidae are most closely related to the tortoises (Testudinidae)"',
    },
    {
      source: 'government', url: INDIANA_BOX_TURTLE,
      says: '"The Eastern box turtle (Terrapene carolina)"; "is terrestrial, spending most its life on land"',
    },
    { source: 'smithsonian', url: SMITHSONIAN_PANCAKE, says: '"has a thin, flat shell"' },
  ],
};

export const CHAPTERS: readonly Chapter[] = [turtles];

/** The chapter an address names, or null. */
export const chapterByKey = (key: string | null): Chapter | null => CHAPTERS.find(chapter => chapter.key === key) ?? null;
