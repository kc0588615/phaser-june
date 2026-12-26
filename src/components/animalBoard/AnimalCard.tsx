// Plan 046: an animal's card, the same paper polaroid hung on a pin as its board tile
// (BoardView.drawTile): the photo fills it, its number handwritten on a paper tag at
// the top right. Ruled out, a red marker cross and a grey photo. It fills its box's
// width; the look lives in globals.css (`.animal-card`). The mystery's card while
// playing is a camera-trap frame with no photo (`TrapCard`): a photo, even blurred,
// would let a player match it to a suspect without reading a clue.
import { useState, type CSSProperties } from 'react';
import { Camera } from 'lucide-react';
import type { PoolSpecies } from '@/clueGame/pool';
import { CARD_PHOTO_PX, photoAt, speciesBadge } from '@/clueGame/speciesInfo';
import { CARD_TILTS } from '@/game/constants';
import { usePicture } from '@/lib/pictures';

/** `loaded`: draw it only from what the page asked for (`loadPictures`, at the same size), and never ask. `alt`: what it shows, where no name beside it says enough. */
export function SuspectPhoto({ species, size = 120, loaded = false, alt = '' }: { species: PoolSpecies | undefined; size?: number; loaded?: boolean; alt?: string }) {
  const [failed, setFailed] = useState(false);
  const url = species?.photo ? photoAt(species.photo.url, size) : '';
  const picture = usePicture(loaded ? url : '');
  const src = loaded ? picture : url;
  if (!src || failed) return <span className="grid h-full w-full place-items-center text-m" {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}>{species ? speciesBadge(species) : '?'}</span>;
  // Crop toward the top: in a tall photo the head sits high, and a centre crop cuts it off.
  // eslint-disable-next-line @next/next/no-img-element -- a small remote Commons thumbnail
  return <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} className="h-full w-full object-cover object-[50%_25%]" />;
}

/** `number`: the animal's number this round (also picks its tilt). `loaded`: draw a photo the page has asked for (`SuspectPhoto`). */
export function AnimalCard({ species, number, marked = false, picked = false, loaded = false }: {
  species: PoolSpecies | undefined; number?: number; marked?: boolean; picked?: boolean; loaded?: boolean;
}) {
  const tilt = number === undefined ? 0 : CARD_TILTS[number % CARD_TILTS.length];
  return (
    <span className={`animal-card ${marked ? 'is-out' : ''} ${picked ? 'is-picked' : ''}`} style={{ '--tilt': `${tilt}deg` } as CSSProperties} aria-hidden="true">
      <span className="animal-card-photo"><SuspectPhoto species={species} size={loaded ? CARD_PHOTO_PX : undefined} loaded={loaded} /></span>
      <i className="animal-card-pin" />
      {marked && (
        <svg className="animal-card-x" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M14 12 L86 84 M86 12 L14 84" />
        </svg>
      )}
      {number !== undefined && <span className="animal-card-num">{number}</span>}
    </span>
  );
}

/** The mystery's card while playing: a camera-trap frame with a camera, not a "?" (a "?" card read as a sixth animal). */
export function TrapCard() {
  return (
    <span className="trap-card">
      <Camera className="h-1/2 w-1/2" aria-hidden="true" />
    </span>
  );
}
