// Which parts of the e2e run: E2E_PARTS, a comma list of the names below; empty means all. Always in this order, one at a
// time, since loads are timed. A module of its own, so an unknown name stops e2e-fresh.mjs before it starts a server too.
const ALL_PARTS = ['game', 'chapter', 'panel', 'journal', 'card', 'deals', 'groups', 'guesses', 'requests'];
const asked = (process.env.E2E_PARTS ?? '').split(',').map(name => name.trim()).filter(Boolean);
const unknown = asked.filter(name => !ALL_PARTS.includes(name));
if (unknown.length > 0) {
  console.error(`E2E_PARTS: no part called ${unknown.join(', ')}. The parts: ${ALL_PARTS.join(', ')}.`);
  process.exit(1);
}

export const PARTS = asked.length > 0 ? ALL_PARTS.filter(name => asked.includes(name)) : ALL_PARTS;
