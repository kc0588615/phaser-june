// How an animal is shown: its card portrait, friendly taxonomy groups and IUCN
// Red List status.
import type { PoolSpecies } from '@/clueGame/pool';

const CLASS_NAMES: Record<string, string> = {
  AMPHIBIA: 'Amphibian', REPTILIA: 'Reptile', MAMMALIA: 'Mammal', AVES: 'Bird', ACTINOPTERYGII: 'Ray-finned fish', INSECTA: 'Insect',
};
export const ORDER_NAMES: Record<string, string> = {
  ANURA: 'Frogs and toads', TESTUDINES: 'Turtles and tortoises', CARNIVORA: 'Carnivores', ARTIODACTYLA: 'Even-toed hoofed mammals',
  CAUDATA: 'Salamanders and newts', SQUAMATA: 'Lizards and snakes', PRIMATES: 'Primates', PHOLIDOTA: 'Pangolins', CHIROPTERA: 'Bats',
  PERISSODACTYLA: 'Odd-toed hoofed mammals', PROBOSCIDEA: 'Elephants', MONOTREMATA: 'Egg-laying mammals', PILOSA: 'Sloths and anteaters', TUBULIDENTATA: 'Aardvarks',
  CINGULATA: 'Armadillos', DIPROTODONTIA: 'Kangaroos, koalas and wombats', DASYUROMORPHIA: 'Meat-eating marsupials',
  PERAMELEMORPHIA: 'Bandicoots and bilbies', AFROSORICIDA: 'Tenrecs and golden moles', MACROSCELIDEA: 'Sengis',
  LAGOMORPHA: 'Rabbits, hares and pikas', RODENTIA: 'Rodents', EULIPOTYPHLA: 'Shrews, moles and relatives',
  // Birds, as the Red List (BirdLife) groups them; lowercased in clues, so no proper nouns.
  ACCIPITRIFORMES: 'Hawks, eagles and relatives', ANSERIFORMES: 'Ducks, geese, swans and screamers', BUCEROTIFORMES: 'Hornbills and hoopoes',
  CATHARTIFORMES: 'Condors and vultures', CHARADRIIFORMES: 'Shorebirds, gulls and relatives', CORACIIFORMES: 'Kingfishers, bee-eaters and rollers',
  CUCULIFORMES: 'Cuckoos, coucals and roadrunners', GALLIFORMES: 'Chickens, pheasants and relatives', GRUIFORMES: 'Cranes, rails and relatives',
  LEPTOSOMIFORMES: 'Cuckoo rollers', OTIDIFORMES: 'Bustards', PASSERIFORMES: 'Perching birds', PELECANIFORMES: 'Pelicans, herons, ibises and relatives',
  PICIFORMES: 'Woodpeckers, toucans and relatives', PSITTACIFORMES: 'Parrots and cockatoos', TROGONIFORMES: 'Trogons and quetzals',
};

/** Friendly names for families, as they finish "Its family is Felidae, ...". */
export const FAMILY_NAMES: Record<string, string> = {
  ARTHROLEPTIDAE: 'the squeaker and cricket frogs', ASCAPHIDAE: 'the tailed frogs', BREVICIPITIDAE: 'the rain frogs',
  CONRAUIDAE: 'the slippery frogs', DENDROBATIDAE: 'the poison dart frogs', MICROHYLIDAE: 'the narrow-mouthed frogs',
  NASIKABATRACHIDAE: 'the purple frogs of India', PHYLLOMEDUSIDAE: 'the leaf frogs', PIPIDAE: 'the tongueless frogs',
  RHACOPHORIDAE: 'the shrub frogs of Asia and Africa', RHINODERMATIDAE: "Darwin's frogs",
  CARETTOCHELYIDAE: 'which has only one living species', EMYDIDAE: 'the pond and box turtles', GEOEMYDIDAE: 'the Asian river and leaf turtles',
  PLATYSTERNIDAE: 'which has only one living species', TESTUDINIDAE: 'the land tortoises', TRIONYCHIDAE: 'the softshell turtles',
  CHRYSOCHLORIDAE: 'the golden moles', BOVIDAE: 'cattle, antelopes, goats and their relatives', GIRAFFIDAE: 'the giraffes and okapis',
  AILURIDAE: 'which has only one living species', CANIDAE: 'the dogs, wolves and foxes', FELIDAE: 'the cats',
  MUSTELIDAE: 'the weasels, ferrets, otters and badgers', PTEROPODIDAE: 'the fruit bats and flying foxes',
  CHLAMYPHORIDAE: 'the armadillos', DASYURIDAE: 'the meat-eating marsupials', MACROPODIDAE: 'the kangaroos and wallabies',
  VOMBATIDAE: 'the wombats', SOLENODONTIDAE: 'the solenodons', OCHOTONIDAE: 'the pikas', MACROSCELIDIDAE: 'the sengis (elephant shrews)',
  TACHYGLOSSIDAE: 'the echidnas', THYLACOMYIDAE: 'the bilbies', EQUIDAE: 'the horses, zebras and donkeys', RHINOCEROTIDAE: 'the rhinos',
  MANIDAE: 'the pangolins', BRADYPODIDAE: 'the three-toed sloths', CERCOPITHECIDAE: 'the monkeys of Africa and Asia',
  DAUBENTONIIDAE: 'which has only one living species', HOMINIDAE: 'the great apes', ELEPHANTIDAE: 'the elephants',
  SCIURIDAE: 'the squirrels, chipmunks and marmots', MYRMECOPHAGIDAE: 'the anteaters', ORYCTEROPODIDAE: 'which has only one living species',
  TAPIRIDAE: 'the tapirs', URSIDAE: 'the bears', INDRIIDAE: 'the indris, sifakas and woolly lemurs',
  CRYPTOBRANCHIDAE: 'the giant salamanders and hellbenders', AMBYSTOMATIDAE: 'the mole salamanders',
  // Birds
  ACCIPITRIDAE: 'the hawks, eagles, kites and relatives', ANHIMIDAE: 'the screamers', BALAENICIPITIDAE: 'which has only one living species',
  BUCEROTIDAE: 'the hornbills', CACATUIDAE: 'the cockatoos', CATHARTIDAE: 'the condors and vultures of the Americas',
  CORVIDAE: 'the crows, jays and magpies', COTINGIDAE: 'the cotingas', CRACIDAE: 'the curassows, guans and chachalacas',
  CUCULIDAE: 'the cuckoos', GRUIDAE: 'the cranes', LEPTOSOMIDAE: 'which has only one living species',
  MEGAPODIIDAE: 'the megapodes (mound-builders)', MENURIDAE: 'the lyrebirds', MEROPIDAE: 'the bee-eaters',
  ODONTOPHORIDAE: 'the quails of the Americas', OTIDIDAE: 'the bustards', PARADISAEIDAE: 'the birds-of-paradise',
  PEDIONOMIDAE: 'which has only one living species', PHASIANIDAE: 'the pheasants, grouse, turkeys and partridges',
  PICIDAE: 'the woodpeckers', PSITTACIDAE: 'the parrots', RALLIDAE: 'the rails, coots and gallinules',
  RAMPHASTIDAE: 'the toucans', TROGONIDAE: 'the trogons and quetzals',
};

export interface RedListStatus {
  code: string;
  label: string;
  /** Tailwind classes for the badge: the Red List's own hues (data, not cc roles), readable in both modes. */
  badge: string;
}

const RED_LIST: Record<string, Omit<RedListStatus, 'code'>> = {
  LC: { label: 'Least Concern', badge: 'bg-emerald-400/20 text-emerald-800 dark:text-emerald-200' },
  NT: { label: 'Near Threatened', badge: 'bg-lime-400/20 text-lime-800 dark:text-lime-200' },
  VU: { label: 'Vulnerable', badge: 'bg-amber-400/20 text-amber-800 dark:text-amber-200' },
  EN: { label: 'Endangered', badge: 'bg-orange-500/20 text-orange-800 dark:text-orange-200' },
  CR: { label: 'Critically Endangered', badge: 'bg-rose-500/25 text-rose-800 dark:text-rose-200' },
  EW: { label: 'Extinct in the Wild', badge: 'bg-fuchsia-500/20 text-fuchsia-800 dark:text-fuchsia-200' },
  EX: { label: 'Extinct', badge: 'bg-zinc-500/25 text-zinc-800 dark:text-zinc-200' },
  DD: { label: 'Data Deficient', badge: 'bg-slate-400/20 text-slate-800 dark:text-slate-200' },
};

export function redListStatus(code: string | null): RedListStatus | null {
  const key = code?.trim().toUpperCase() ?? '';
  const known = RED_LIST[key];
  return known ? { code: key, ...known } : null;
}

const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

/** The width a photo is drawn at in the field guide, on the round-end card and on a chapter's cards: one address for all, so a page that asked for it once serves them all. */
export const CARD_PHOTO_PX = 330;

/** A Commons thumbnail at a standard width (120, 250, 330, 500...); other URLs as they are. */
export function photoAt(url: string, width: number): string {
  return url.replace(/\/\d+px-([^/]+)$/, `/${width}px-$1`);
}

/** The addresses of these animals' photos at CARD_PHOTO_PX, in this order, for `loadPictures`. An animal without one is left out. */
export const cardPhotoUrls = (animals: ReadonlyArray<Pick<PoolSpecies, 'photo'> | undefined>): string[] =>
  animals.flatMap(animal => (animal?.photo ? [photoAt(animal.photo.url, CARD_PHOTO_PX)] : []));

/** e.g. "Amphibian · Frogs and toads · Rhinodermatidae family". */
export function taxonomyLine(species: PoolSpecies): string {
  const parts = [
    species.className ? CLASS_NAMES[species.className.toUpperCase()] ?? titleCase(species.className) : null,
    species.taxonOrder ? ORDER_NAMES[species.taxonOrder.toUpperCase()] ?? titleCase(species.taxonOrder) : null,
    species.family ? `${titleCase(species.family)} family` : null,
  ];
  return parts.filter(Boolean).join(' · ');
}

// Card portraits, most specific first: family, then order, then class.
const FAMILY_EMOJI: Record<string, string> = {
  FELIDAE: '🐅', CANIDAE: '🐺', MUSTELIDAE: '🦡', AILURIDAE: '🦊', GIRAFFIDAE: '🦒', BOVIDAE: '🐐',
  EQUIDAE: '🦓', RHINOCEROTIDAE: '🦏', HOMINIDAE: '🦧', URSIDAE: '🐼', MYRMECOPHAGIDAE: '🐜',
};
const ORDER_EMOJI: Record<string, string> = {
  ANURA: '🐸', CAUDATA: '🦎', TESTUDINES: '🐢', ARTIODACTYLA: '🦌', PRIMATES: '🐒', PROBOSCIDEA: '🐘', PILOSA: '🦥',
  DIPROTODONTIA: '🦘', MONOTREMATA: '🦔', EULIPOTYPHLA: '🦔', CHIROPTERA: '🦇', LAGOMORPHA: '🐇',
  PERAMELEMORPHIA: '🐇', RODENTIA: '🐿️', MACROSCELIDEA: '🐁', AFROSORICIDA: '🐁', PERISSODACTYLA: '🐎',
};
const CLASS_EMOJI: Record<string, string> = { AMPHIBIA: '🐸', REPTILIA: '🦎', MAMMALIA: '🐾', AVES: '🐦' };

/** Card portrait: an emoji for the animal's group, else its initials. */
export function speciesBadge(species: Pick<PoolSpecies, 'commonName' | 'className' | 'taxonOrder' | 'family'>): string {
  return FAMILY_EMOJI[species.family?.toUpperCase() ?? ''] ?? ORDER_EMOJI[species.taxonOrder ?? ''] ?? CLASS_EMOJI[species.className ?? '']
    ?? species.commonName.split(/\s+/).map(word => word[0]).join('').slice(0, 2).toUpperCase();
}
