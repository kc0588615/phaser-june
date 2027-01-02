#!/usr/bin/env bash
# What the write scripts must refuse, run as the real commands on the dev copy (plan 2027-01-02-cc-turtle-ids, part 8).
# The ways they could fail, written before the code:
#   T1. No --target, an unknown one, two of them, a misspelt flag or a stray word is accepted; a mode that writes
#       nothing takes a --target and ignores it.
#   T2. A connection to the wrong database is accepted. (Dev has one login, so here the role is wrong too; the pairs
#       that differ in one of the two are in tests/db/target.test.ts, with T3.)
#   T4. The check runs after a write, or outside the write's transaction.
#   T5. A lock that someone holds blocks a build for ever.
#   T6. The right target is refused.
# No case can change a row, even when the guard it tests is broken, because something else stops it:
#   - refused before connecting: DATABASE_URL is a dead address;
#   - a build: one fact ends in a NUL character, which checkProfile passes and Postgres refuses. Facts load last, so
#     a build that passes every check still rolls back;
#   - the iucn import: its shapefile's id is already in iucn, so it is skipped;
#   - the country import: its one country has broken coordinates, which Postgres refuses. Its right target is never
#     tried: it would empty the countries;
#   - the trace load: its id is in iucn, so the one-source trigger refuses it.
# A refusal counts only in its own words, never in those of what stops it. The commands run in a temporary copy of the
# repo that has no .env.local, with nothing from the environment but PATH, HOME and DATABASE_URL. The locks it takes
# stop writers for seconds, never readers. Dev copy only, alone, under the dev-copy guard:
#   bash tests/db/write-guards.sh      one "ok" or "FAIL" line a case; exit 1 on any FAIL
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
repo=$PWD
: "${DATABASE_URL:?export the dev copy\'s DATABASE_URL: run this under the dev-copy guard}"
db() { ./scripts/db -qAt "$@"; }
[ "$(db -F/ -c 'SELECT current_user, current_database()')" = critter_dev/phaser_june_dev ] \
  || { echo 'FAIL: not critter_dev on the dev copy (phaser_june_dev)'; exit 1; }

DEAD='postgres://nobody@127.0.0.1:9/nowhere'
tmp=$(mktemp -d)
copy=$tmp/repo
holder=
cleanup() { [ -n "$holder" ] && release; rm -rf "$tmp"; }
trap cleanup EXIT
failed=0
ok() { echo "ok    $1"; }
fail() { echo "FAIL  $1: ${2//$'\n'/ | }" | sed -E 's#://[^ ]*@#://#g' | cut -c1-400; failed=1; }

# ── The copy, and the files that can't be loaded ──────────────────────────────────────────────────────────────

mkdir "$copy" && cp -r scripts src db package.json tsconfig.json "$copy" && ln -s "$repo/node_modules" "$copy/node_modules" || exit 1
ID=$(db -c 'SELECT min(id_no)::bigint FROM iucn')
[[ $ID =~ ^[0-9]+$ ]] || { echo 'FAIL: no id_no in iucn'; exit 1; }
node - "$copy/db/content/animals" "$tmp" "$ID" <<'JS' || { echo 'FAIL: could not write the test files'; exit 1; }
const { readdirSync, readFileSync, writeFileSync } = require('node:fs');
const [animals, out, id] = process.argv.slice(2);
const first = `${animals}/${readdirSync(animals).sort()[0]}`;
const profile = JSON.parse(readFileSync(first, 'utf8'));
profile.facts[0].text += '\u0000';
writeFileSync(first, `${JSON.stringify(profile, null, 2)}\n`);

const ring = [[140, -6], [140, -5], [141, -5], [141, -6], [140, -6]]; // clockwise: a shapefile's outer ring
const save = (name, geometry, properties) => writeFileSync(`${out}/${name}`,
  JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties, geometry }] }));
save('countries.geojson', { type: 'Polygon', coordinates: 'broken' }, { name: 'Nowhere' });
save('trace.geojson', { type: 'Polygon', coordinates: [ring] }, {
  traced: true, id_no: Number(id), assessment_id: 1, citation: 'tests/db/write-guards.sh', legend: 'Extant (resident)',
  presence: 1, origin: 1, seasonal: 1, traced_on: '2027-01-02',
});

const columns = [['id_no', 'N', 12, id.padStart(12)], ['sci_name', 'C', 20, 'Testudo nusquam'.padEnd(20)]];
const dbf = Buffer.alloc(32 + 32 * columns.length + 1);
dbf[0] = 3; dbf.writeUInt32LE(1, 4); dbf.writeUInt16LE(dbf.length, 8);
dbf.writeUInt16LE(1 + columns.reduce((sum, column) => sum + column[2], 0), 10);
columns.forEach(([name, type, length], i) => { const at = 32 + 32 * i; dbf.write(name, at); dbf.write(type, at + 11); dbf[at + 16] = length; });
dbf[dbf.length - 1] = 0x0d;
writeFileSync(`${out}/test.dbf`, Buffer.concat([dbf, Buffer.from(` ${columns.map(column => column[3]).join('')}`)]));
const shape = Buffer.alloc(48 + 16 * ring.length);
shape.writeInt32LE(5, 0); shape.writeInt32LE(1, 36); shape.writeInt32LE(ring.length, 40);
ring.forEach(([x, y], i) => { shape.writeDoubleLE(x, 48 + 16 * i); shape.writeDoubleLE(y, 56 + 16 * i); });
const entry = Buffer.alloc(8); entry.writeInt32BE(50, 0); entry.writeInt32BE(shape.length / 2, 4);
writeFileSync(`${out}/test.shx`, Buffer.concat([Buffer.alloc(100), entry]));
writeFileSync(`${out}/test.shp`, Buffer.concat([Buffer.alloc(108), shape]));
JS

content=(npm run -s content --)
iucn=(npm run -s iucn --)
countries=(node scripts/import-natural-earth.mjs "$tmp/countries.geojson")
trace=(npm run -s trace -- load "$tmp/trace.geojson")
shp=(import "$tmp/test.shp" 'Testudo nusquam')

# ── Running a case ────────────────────────────────────────────────────────────────────────────────────────────

# in_copy <command…>: in the copy, with a clean environment. Not `env -i DATABASE_URL=…`: that shows the password in ps.
in_copy() { (
  cd "$copy" || exit 1
  for name in $(compgen -e); do case $name in PATH | HOME | DATABASE_URL) ;; *) unset "$name" ;; esac; done
  exec timeout 90 "$@"
) 2>&1; }

# refuses <case> <its own words> <command…>: fails, and says so in those words.
refuses() {
  local name=$1 words=$2 out status; shift 2
  out=$(in_copy "$@"); status=$?
  if [ "$status" -ne 0 ] && grep -qE -- "$words" <<<"$out"; then ok "$name"; else fail "$name" "exit $status, $out"; fi
}
refuses_offline() { DATABASE_URL=$DEAD refuses "$@"; }

# hold <table> / release: another session with a lock that stops writers and no reader. It waits at its input, so it
# ends with this script, whatever happens.
hold() {
  local line
  coproc HOLDER { ./scripts/db -qAt -f - 2>&1; }
  holder=$HOLDER_PID
  printf 'BEGIN;\nLOCK TABLE %s IN SHARE ROW EXCLUSIVE MODE;\n\\echo held\n' "$1" >&"${HOLDER[1]}"
  read -r -t 20 line <&"${HOLDER[0]}"
  [ "${line:-}" = held ] || { echo "FAIL: could not lock $1: ${line:-no answer}"; exit 1; }
}
release() { printf 'ROLLBACK;\n\\q\n' >&"${HOLDER[1]}"; wait "$holder"; holder=; }

fingerprint() { db -f tests/db/fingerprint.sql; (cd "$copy" && find db/content -type f -print0 | sort -z | xargs -0 md5sum | md5sum); }
before=$(fingerprint)
echo "$before"

# ── T1: what is asked, before any connection ──────────────────────────────────────────────────────────────────

NO_TARGET='--target must be phaser_june_dev or phaser_june'
for script in content iucn countries; do
  case $script in
    content) run=("${content[@]}" build) ;;
    iucn) run=("${iucn[@]}" "${shp[@]}") ;;
    countries) run=("${countries[@]}") ;;
  esac
  refuses_offline "T1 $script: no --target" "$NO_TARGET" "${run[@]}"
  refuses_offline "T1 $script: an unknown --target" "$NO_TARGET" "${run[@]}" --target prod
  refuses_offline "T1 $script: two --targets" "$NO_TARGET" "${run[@]}" --target phaser_june_dev --target phaser_june
  refuses_offline "T1 $script: --target with no value" "'--target <value>' argument missing" "${run[@]}" --target
  refuses_offline "T1 $script: a misspelt flag" "Unknown option '--tagret'" "${run[@]}" --target phaser_june_dev --tagret phaser_june_dev
done
refuses_offline 'T1 content: a stray word' "Unexpected 'x'" "${content[@]}" build x --target phaser_june_dev
refuses_offline 'T1 countries: a second file' "Unexpected 'x.geojson'" "${countries[@]}" x.geojson --target phaser_june_dev
for mode in check ranges photos preview; do
  refuses_offline "T1 content: $mode with a --target" 'Only build takes --target' "${content[@]}" "$mode" --target phaser_june_dev
done
refuses_offline 'T1 iucn: find with a --target' 'Only import takes --target' "${iucn[@]}" find "$tmp" 'Testudo nusquam' --target phaser_june_dev

# ── T2 and T4: connected to dev, asked for live. The build's first table is held, so its refusal came before it ───

WRONG='Refused: --target phaser_june needs database phaser_june as postgres; connected to phaser_june_dev as critter_dev'
hold species_facts
refuses 'T2 content: build on the wrong database, before its first delete' "$WRONG" "${content[@]}" build --target phaser_june
release
refuses 'T2 iucn: import into the wrong database' "$WRONG" "${iucn[@]}" "${shp[@]}" --target phaser_june
refuses 'T2 countries: import into the wrong database' "$WRONG" "${countries[@]}" --target phaser_june
refuses 'T2 trace: load into the wrong database' "$WRONG" "${trace[@]}" --target phaser_june

# ── T5: a held lock ───────────────────────────────────────────────────────────────────────────────────────────

hold species_deduction_clues
started=$SECONDS
refuses 'T5 content: a build gives up on a held table' 'canceling statement due to lock timeout' "${content[@]}" build --target phaser_june_dev
took=$((SECONDS - started))
if [ "$took" -lt 30 ]; then ok "T5 content: in ${took} s"; else fail 'T5 content: too slow' "${took} s"; fi
release

# ── T6: the right target gets through the guard, as far as what stops it ──────────────────────────────────────

out=$(in_copy "${iucn[@]}" "${shp[@]}" --target phaser_june_dev); status=$?
if [ "$status" -eq 0 ] && grep -qF "Testudo nusquam ($ID): already in iucn, skipped" <<<"$out"; then ok 'T6 iucn: import on the right database'
else fail 'T6 iucn: import on the right database' "exit $status, $out"; fi
refuses 'T6 trace: load on the right database, as far as the trigger' 'would have range rows in both' "${trace[@]}" --target phaser_june_dev
# Last: setval survives a rollback, and the full set leaves the sequences where a build does.
refuses 'T6 content: the full set, as far as the bad fact' 'unsupported Unicode escape sequence' "${content[@]}" build --target phaser_june_dev

# ── Nothing changed ───────────────────────────────────────────────────────────────────────────────────────────

after=$(fingerprint)
if [ "$before" = "$after" ]; then ok 'T4 every table and profile is as it was'; else fail 'T4 a table or a profile changed' "$after"; fi
if [ "$failed" -eq 0 ]; then echo 'write-guards.sh: all passed'; else echo 'write-guards.sh: FAIL'; fi
exit "$failed"
