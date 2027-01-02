// Which parts of the e2e run: E2E_PARTS, a comma list of the names below; empty means all. With a "-" before every name: all but
// those. Always in this order, one at a time, since loads are timed. A module of its own, so an unknown name stops e2e-fresh.mjs before it starts a server too.
const ALL_PARTS = ['game', 'chapter', 'panel', 'journal', 'card', 'deals', 'groups', 'guesses', 'requests'];
const asked = (process.env.E2E_PARTS ?? '').split(',').map(name => name.trim()).filter(Boolean);
const isLeftOut = asked.length > 0 && asked.every(name => name.startsWith('-'));
const names = isLeftOut ? asked.map(name => name.slice(1)) : asked;
const unknown = names.filter(name => !ALL_PARTS.includes(name));
if (unknown.length > 0) {
  console.error(`E2E_PARTS: no part called ${unknown.join(', ')}. The parts: ${ALL_PARTS.join(', ')}.`);
  process.exit(1);
}

export const PARTS = names.length > 0 ? ALL_PARTS.filter(name => names.includes(name) !== isLeftOut) : ALL_PARTS;
