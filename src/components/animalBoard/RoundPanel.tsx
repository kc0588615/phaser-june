// The picture panel above the evidence grid: what the player just found out, as one picture with a few words, and every
// witness note so far as a small picture beside the notes button. It draws what it is told (roundPanel.ts `PanelKnown`)
// and holds no rule of the game. One layout for every view, so nothing moves or unmounts when the picture changes: the
// status line stays, whatever is up. Its height is `--ev-beside` (globals.css); not a live region, since AnimalGame's
// say what changed. The drawings are CluePicture's and RegionMap's; words and buttons stay here, on theme tokens.
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Camera } from 'lucide-react';
import type { PoolSpecies } from '@/clueGame/pool';
import { traitLabel } from '@/clueGame/questionMatch';
import { regionsInView } from '@/clueGame/regionMap';
import { PANEL_TEXT, pictureOfQuestion, pictureOfSign, type PanelFocus, type PanelKnown } from '@/clueGame/roundPanel';
import { signPhrase } from '@/clueGame/signs';
import { CARD_PHOTO_PX } from '@/clueGame/speciesInfo';
import { useUnits } from '@/components/clueGame/useUnits';
import { CrossOut, SuspectPhoto } from './AnimalCard';
import { CluePicture } from './CluePicture';

const REGION = 'region:';

interface Props {
  focus: PanelFocus;
  known: PanelKnown;
  speciesById: ReadonlyMap<number, PoolSpecies>;
  nameOf: (id: number) => string;
  /** Animals in the round. */
  animals: number;
  /** The smallest panel: one line of words, no status line. */
  compact: boolean;
  /** Over the picture's top left corner, which the pictures leave free; null in the smallest panel, whose picture is too small. */
  menuButton: ReactNode;
  /** The round is over and the table stands in its place (AnimalGame): it keeps its room, unseen. */
  folded: boolean;
  /** The status line. */
  ticker: ReactNode;
  notesButton: ReactNode;
  /** Shows a note big; without it the small pictures are disabled, and keep their look. */
  onNote?: (sign: string) => void;
  /** Rules an animal out or brings it back; without it the button is gone. */
  onRule?: (id: number, ruledOut: boolean) => void;
}

/** A sign that has no drawing: its words in the picture's place, at the foot, clear of the menu button. */
function WordsCard({ words, name }: { words: string; name: string }) {
  return (
    <span role="img" aria-label={name} className="flex h-full items-end rounded-xs bg-neutral-3 px-xs pb-xxs outline-2 -outline-offset-2 outline-notes-edge">
      <span data-panel-words="" className="line-clamp-2 min-w-0 text-s font-heavy text-neutral-10 tall-panel:text-m">{words}</span>
    </span>
  );
}

/** What one view shows. `label`: the words beside the picture; `aside`: a stamp or a second word after them. */
interface View { picture: ReactNode; label: string; aside?: ReactNode; captions?: ReactNode[] }

function viewOf({ focus, known, speciesById, nameOf, animals, compact }: Props, inUnits: (text: string) => string): View {
  const start: View = { picture: <span role="img" aria-label={PANEL_TEXT.start} className="grid h-full place-items-center rounded-xs bg-neutral-3 text-neutral-7"><Camera className="h-1/2 w-1/2" aria-hidden="true" /></span>, label: PANEL_TEXT.start };
  switch (focus.kind) {
    case 'start': return start;
    case 'question': {
      const question = known.questions.find(({ tag }) => tag === focus.tag);
      if (!question) return start;
      const { tag, answer } = question, picture = pictureOfQuestion(tag), state = answer ?? 'open', label = inUnits(traitLabel(tag));
      const earlier = known.questions.flatMap(other => other.tag !== tag && other.answer && other.tag.startsWith(REGION) ? [{ region: other.tag.slice(REGION.length), state: other.answer }] : []);
      const left = picture.kind === 'map' ? regionsInView(picture.region, earlier.map(({ region }) => region), compact).left : [];
      return {
        picture: <CluePicture picture={picture} state={state} earlier={earlier} compact={compact} name={`${label}: ${PANEL_TEXT.state[state]}`} />,
        label,
        aside: answer && <span data-panel-stamp={answer} className="shrink-0 rounded-xs bg-emphasis-icon px-xxs font-heavy text-on-emphasis-icon">{answer === 'yes' ? 'Yes' : 'No'}</span>,
        captions: earlier.filter(({ region }) => left.includes(region)).map(({ region, state: told }) => <><span aria-hidden="true">{told === 'yes' ? '✓' : '✗'} </span>{traitLabel(REGION + region)}<span className="sr-only">: {PANEL_TEXT.state[told]}</span></>),
      };
    }
    case 'note': {
      const note = known.notes.find(({ sign }) => sign === focus.sign);
      if (!note) return start;
      const words = signPhrase(note.sign), also = note.also.map(sign => `or ${signPhrase(sign)}`).join(' ');
      const name = also ? `${words} ${also}` : words, fits = PANEL_TEXT.fits(note.fits, animals), picture = pictureOfSign(note.sign);
      const onCard = picture.kind === 'mark' && !compact;
      // The card and the line beside it read as one sentence, so there an "or ..." comes before the label.
      const aside = also && <span data-panel-also="" className={`min-w-0 shrink-[99] truncate text-neutral-7 ${onCard ? 'order-first' : ''}`}>{also}</span>;
      return onCard ? { picture: <WordsCard words={words} name={name} />, label: fits, aside } : { picture: <CluePicture picture={picture} name={name} />, label: words, aside, captions: [fits] };
    }
    case 'animal': {
      const gone = known.gone.includes(focus.id), out = gone || known.ruledOut.includes(focus.id), label = nameOf(focus.id);
      return {
        picture: (
          <span className="relative block h-full overflow-hidden rounded-xs bg-neutral-3">
            <span className={`block h-full ${out ? 'opacity-60 grayscale' : ''}`}><SuspectPhoto species={speciesById.get(focus.id)} size={CARD_PHOTO_PX} loaded alt={label} /></span>
            {out && <CrossOut />}
          </span>
        ),
        label, captions: out ? [gone ? PANEL_TEXT.gone : PANEL_TEXT.ruledOut] : [],
      };
    }
  }
}

export function RoundPanel(props: Props) {
  const { focus, known, compact, folded, menuButton, ticker, notesButton, onNote, onRule, animals } = props;
  const { picture, label, aside, captions = [] } = viewOf(props, useUnits());
  const animal = focus.kind === 'animal' && !known.gone.includes(focus.id) ? focus.id : null;
  const out = animal !== null && known.ruledOut.includes(animal);
  const high = compact ? 'h-6' : 'h-7';
  // A new note is the strip's first: back to the start, wherever the player had scrolled it.
  const strip = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => { if (strip.current) strip.current.scrollLeft = 0; }, [known.notes.length]);
  // In one line, the last is the one cut short.
  const captionLines = captions.map((caption, i) => <span key={i} data-panel-caption="" className={`truncate text-center text-xs font-medium ${compact && i < captions.length - 1 ? 'shrink-0' : 'min-w-0'}`}>{caption}</span>);
  return (
    <div data-round-panel={focus.kind} className={`flex h-(--ev-beside) shrink-0 gap-xs px-xxs [container-type:size] [grid-area:panel] md:px-s ${compact ? 'py-px' : 'py-xxs'} ${folded ? 'invisible' : ''}`}>
      {/* The captions share the picture's box: the picture gives them the height they need. */}
      <div data-panel-picture="" className={`relative flex aspect-[4/3] h-full shrink-0 flex-col ${compact ? '' : 'max-w-44 narrow:max-w-32'}`}>
        {menuButton}
        <div className="min-h-0 flex-1">{picture}</div>
        {!compact && captionLines}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        {/* Where the panel is tall, what doesn't fit after the label gets a line of its own: a question's answer, a note's "or ...". */}
        <p className={`m-0 flex shrink-0 items-baseline gap-x-xs ${compact ? 'h-4 text-s leading-[16px]' : 'text-s'} ${compact ? '' : focus.kind === 'question' ? 'flex-wrap' : focus.kind === 'note' ? 'tall-panel:flex-wrap' : ''}`}>
          <b data-panel-label="" className={`font-heavy ${focus.kind === 'animal' ? 'narrow:text-xs' : compact ? '' : 'text-m narrow:text-s'} ${compact ? 'max-w-full shrink-0 truncate' : focus.kind === 'animal' ? 'line-clamp-2 min-w-0' : 'shrink-0'}`}>{label}</b>
          {aside}
          {compact && captionLines}
        </p>
        {ticker}
        <div data-panel-strip="" className={`flex shrink-0 items-center gap-xxs ${high}`}>
          {notesButton}
          {animal !== null && onRule && (
            <button type="button" data-panel-rule={out ? 'back' : 'out'} onClick={() => onRule(animal, !out)} className={`btn h-full shrink-0 whitespace-nowrap px-s py-zero text-xs ${out ? 'btn-outline' : 'btn-danger'}`}>{out ? 'Bring back' : 'Rule out'}</button>
          )}
          {/* Newest first, each with its word: many signs share a category's mark. */}
          <ul ref={strip} aria-label="Witness notes" className="m-0 flex h-full min-w-0 flex-1 list-none gap-xxs overflow-x-auto overscroll-x-contain p-0 [scrollbar-width:none]">
            {[...known.notes].reverse().map(({ sign, fits }) => (
              <li key={sign} className="h-full shrink-0">
                <button
                  type="button" data-chip={sign} disabled={!onNote} onClick={() => onNote?.(sign)}
                  aria-current={focus.kind === 'note' && focus.sign === sign ? 'true' : undefined} aria-label={`${signPhrase(sign)}, ${PANEL_TEXT.fits(fits, animals)}`}
                  className="flex h-full items-center gap-xxs whitespace-nowrap rounded-xs bg-neutral-3 pr-xs text-xs font-medium -outline-offset-2 aria-[current]:outline aria-[current]:outline-2 aria-[current]:outline-notes-edge enabled:hover:bg-neutral-4"
                >
                  <span className="aspect-square h-full p-px"><CluePicture picture={pictureOfSign(sign)} name={null} /></span>
                  {signPhrase(sign)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
