# Critter Connect

An educational animal game for grades 6–12. Pick a continent or an animal group on a globe, then find the animal the camera saw among five look-alikes pinned on a small board: match gems to fill clue orders that answer yes/no questions, set off the toys big matches leave, rule look-alikes out in the evidence grid and release them from the board. Every animal you find glows on the globe and goes in your Field Journal; the round-end card and the journal both show its page (family tree, range map, field notes with their sources), and the journal counts what you've found by family tree and by world region.

Next.js 16 (pages + API routes), Phaser 4 (the board), MapLibre GL (the globe), Drizzle + PostgreSQL/PostGIS (content, ranges, places).

## Run it

```bash
npm install
npm run dev          # http://localhost:8080
npm test             # rules, content checks, board model
npm run e2e:fresh    # headless Chrome plays the dev build on its own server; artifact in e2e-artifacts/
npm run typecheck && npm run lint
```

`.env.local` needs `DATABASE_URL`.

## Where things are

- `src/pages/index.tsx` → `src/components/globe/`: the globe and the picker of continents and animal groups.
- `src/pages/explore.tsx` → `src/components/animalBoard/`: the game screen (rules in `src/clueGame/animalBoard.ts`, `animalSession.ts` and `questionMatch.ts`); pieces it shares with the journal are in `src/components/clueGame/`.
- `src/pages/review.tsx` → `src/components/chapter/`: a chapter's home: its reviews, final match and badge. Its rounds are played at `/explore/?chapter=turtles`; data in `src/clueGame/chapters.ts`, words in `turtles.copy.json` beside it.
- `src/clueGame/`: the game's rules as pure, tested TypeScript.
- `src/game/`: the Phaser board (model, view, input), talking to React only through `EventBus.ts`.
- `src/app/api/`: `places`, `places/outline`, `clue-game/pool`, `clue-game/ranges`.
- `src/db/index.ts`: the database client (Drizzle over postgres.js; queries are raw SQL).
- `db/schema.sql`: the database schema (tables and views); `db/content/`: the animal profiles and their sources (`npm run content`); `db/analysis/clue-match/`: read-only SQL exercises.

## Docs

- [`docs/CLUE_MATCH.md`](docs/CLUE_MATCH.md): how the game and globe work, the rules, the content workflow, the database, practice SQL.
- [`docs/CONTENT_SOURCES.md`](docs/CONTENT_SOURCES.md): where animal facts come from (tiered sources), the clue tag vocabulary, adding an animal.
- [`docs/DEPLOY.md`](docs/DEPLOY.md): running it on the VPS over HTTPS, the app's database role, nightly backups.
- [`docs/DATABASE_ACCESS.md`](docs/DATABASE_ACCESS.md), [`docs/SHAPEFILE_BEST_PRACTICES.md`](docs/SHAPEFILE_BEST_PRACTICES.md), [`docs/DRIZZLE_ORM_GUIDE.md`](docs/DRIZZLE_ORM_GUIDE.md): the data layer.
- [`AGENTS.md`](AGENTS.md): notes for coding agents.

Licences: the code is MIT ([`LICENSE`](LICENSE)); the content in `db/content/` is licensed per source ([`CONTENT_LICENSE.md`](CONTENT_LICENSE.md)).
