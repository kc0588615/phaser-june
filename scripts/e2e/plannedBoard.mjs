// A board made for one case: its moves are laid out beforehand, so a single swap brings exactly the news a check is
// about (two answers, a witness note, a release), where a dealt board would have to be searched for it. Pure.
const COLS = 7, ROWS = 7;
const COLORS = ['orange', 'yellow', 'green', 'blue', 'black'];
const WITNESS = 'purple';
/** The row each move is played on, with a row above it and below it. The upper one first: what it clears fills up from
 *  the top, so the lower one stays as laid out. */
const LANES = [1, 4];
/** Places no move comes near, for the animals a case isn't about. */
const ASIDE = [[6, 1], [6, 3], [6, 5], [6, 6], [6, 0]];

/** The same numbers from 0 to 1 every time (mulberry32). */
const numbers = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};

/** The runs of three or more on a column-major grid, as "color:length". Pinned cells and witness gems never match. */
function runsOn(grid, pinned) {
  const at = (x, y) => (x < COLS && y < ROWS && !pinned.has(`${x},${y}`) && grid[x][y] !== WITNESS ? grid[x][y] : null);
  const runs = [];
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    for (let x = 0; x < COLS; x++) {
      for (let y = 0; y < ROWS; y++) {
        const color = at(x, y);
        if (!color || (x >= dx && y >= dy && at(x - dx, y - dy) === color)) continue;
        let length = 1;
        while (at(x + dx * length, y + dy * length) === color) length++;
        if (length >= 3) runs.push(`${color}:${length}`);
      }
    }
  }
  return runs.sort();
}

/**
 * `moves` (at most two, played in order): `gems`: the one or two colors a swap clears, three of each; `witness`: it takes
 * a witness gem too; `beside`, `above`: animals right next to the cleared run; `besideOther`: one next to the second
 * color's; `again`: what falls into its place clears three more of the first color (only for a move alone, with no animal
 * `above`). `animals`: every animal on the board.
 * Returns the `board` for a saved round, and each move's swap.
 */
export function plannedBoard({ animals, moves, roundNo = 1 }) {
  const lanes = moves.map(({ again }, i) => LANES[again ? 1 : i]); // the upper lane has no room for what falls
  const placed = moves.flatMap(({ beside, above, besideOther }, i) => [[[0, lanes[i]], beside], [[2, lanes[i] - 1], above], [[0, lanes[i] + 1], besideOther]]).filter(([, id]) => id !== undefined);
  const rest = animals.filter(id => !placed.some(([, other]) => other === id));
  const pins = [...placed, ...rest.map((id, i) => [ASIDE[i], id])];
  const pinned = new Set(pins.map(([cell]) => cell.join()));
  const swaps = lanes.map(y => ({ from: [3, y], to: [3, y + 1] }));
  const random = numbers(1);
  for (let tries = 0; tries < 2000; tries++) {
    const grid = Array.from({ length: COLS }, () => []);
    for (let x = 0; x < COLS; x++) {
      for (let y = 0; y < ROWS; y++) grid[x][y] = COLORS.toSorted(() => random() - 0.5).find(color => color !== grid[x - 1]?.[y] && color !== grid[x][y - 1]);
    }
    moves.forEach(({ gems: [color, other], witness, again }, i) => {
      const y = lanes[i];
      grid[1][y] = grid[2][y] = grid[3][y + 1] = color;
      if (other) grid[1][y + 1] = grid[2][y + 1] = grid[3][y] = other;
      if (witness) grid[4][y] = WITNESS;
      if (again) grid[0][y - 1] = grid[1][y - 2] = grid[2][y - 2] = color; // the last two fall beside the first
    });
    const fits = runsOn(grid, pinned).length === 0 && swaps.every(({ from, to }, i) => {
      const after = grid.map(column => [...column]);
      [after[from[0]][from[1]], after[to[0]][to[1]]] = [after[to[0]][to[1]], after[from[0]][from[1]]];
      return runsOn(after, pinned).join() === moves[i].gems.map(color => `${color}:3`).sort().join();
    });
    if (fits) return { board: { roundNo, grid, toys: grid.map(column => column.map(() => null)), pins }, swaps };
  }
  throw new Error(`no board for ${JSON.stringify(moves)}`);
}
