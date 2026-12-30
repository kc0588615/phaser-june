import type { PoolSpecies } from '@/clueGame/pool';
import { photoAt, speciesBadge } from '@/clueGame/speciesInfo';
import { usePicture } from '@/lib/pictures';

/** Wide enough for the journal's largest photo. One size for all: a larger one for the animal opened would tell what was found. */
export const PORTRAIT_PX = 250;

/** The address of an animal's portrait photo, for `loadPictures`. */
export const portraitUrl = (photo: NonNullable<PoolSpecies['photo']>) => photoAt(photo.url, PORTRAIT_PX);

/** The animal's photo in a circle, or its emoji badge when there is no photo (or it isn't loaded). It only draws: the sheet around it asks. */
export function SpeciesPortrait({ species, className }: {
  species: Pick<PoolSpecies, 'commonName' | 'className' | 'taxonOrder' | 'family' | 'photo'>;
  /** Size, border and background of the circle. */
  className: string;
}) {
  const picture = usePicture(species.photo ? portraitUrl(species.photo) : '');
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`} aria-hidden="true">
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element -- a blob: address, already loaded
        <img src={picture} alt="" decoding="async" draggable={false} className="h-full w-full object-cover" />
      ) : speciesBadge(species)}
    </span>
  );
}

/** "Photo: Charles J. Sharp, CC BY-SA 4.0", linked to the file page (the license asks for credit). */
export function PhotoCredit({ photo }: { photo: NonNullable<PoolSpecies['photo']> }) {
  return (
    <a href={photo.page} target="_blank" rel="noopener noreferrer" className="text-neutral-7 underline decoration-neutral-5 underline-offset-2 hover:text-neutral-9">
      Photo: {photo.credit}, {photo.license}
    </a>
  );
}
