// The source registry and page citations from db/content/, as JSON imports so the bundler ships them
// (the run image has no db/ folder). Server and scripts only: the client gets citations in the pool.
import sourcesJson from '../../db/content/sources.json';
import citationsJson from '../../db/content/citations.json';
import { CHAPTERS } from '@/clueGame/chapters';
import { CHAPTERS as OLD_CHAPTERS } from '@/clueGame/oldChapters';
import type { CitedPage } from '@/clueGame/citations';
import type { CitationData } from '@/clueGame/pool';
import type { ContentSource } from '@/clueGame/profiles';

/** db/content/sources.json (JSON infers `tier: number`; only the table's `CHECK` holds it to 1-4). */
export const contentSources = sourcesJson as ContentSource[];
/** db/content/citations.json: page URL -> its citation entry. */
export const citedPages: Readonly<Record<string, CitedPage>> = citationsJson;
/** What the pool's citations are built from; the chapters' own pages come along, since no clue or fact cites them. */
export const citationData: CitationData = { registry: contentSources, pages: citedPages, extra: [...CHAPTERS.flatMap(chapter => chapter.sources), ...OLD_CHAPTERS.flatMap(chapter => chapter.sources)] };
