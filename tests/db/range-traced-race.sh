#!/usr/bin/env bash
# Two writers of one id_no, one per table, must not both commit (Goal 4 of plans/2026-12-05-cc-birds-foundations.md,
# D11; F9). Session A inserts a traced row and holds its transaction 5 s; session B starts 1 s later and inserts an
# iucn row with the same id under lock_timeout 2s. The trigger's per-id advisory lock makes B wait, so B must fail
# with SQLSTATE 55P03 (lock_not_available). Both roll back: nothing is written. The lock only works if the waiter's
# check then sees the other's commit, i.e. under READ COMMITTED; a writer in REPEATABLE READ or SERIALIZABLE keeps its
# old snapshot, so the trigger must refuse it outright (Astra code review MUST-FIX 1). Dev copy only, under the dev-copy guard:
#   bash tests/db/range-traced-race.sh
set -uo pipefail
cd "$(dirname "$0")/../.."
db() { ./scripts/db "$@"; }

[ "$(db -tAc 'select current_database()')" = phaser_june_dev ] || { echo 'FAIL: not the dev copy (phaser_june_dev)'; exit 1; }
ID=900000002
GEOM="ST_GeomFromText('MULTIPOLYGON(((140 -6,141 -6,141 -5,140 -5,140 -6)))', 4326)"
db -tAc "SELECT 1 / (NOT EXISTS (SELECT 1 FROM range_traced WHERE id_no = $ID) AND NOT EXISTS (SELECT 1 FROM iucn WHERE id_no = $ID))::int" \
  || { echo 'FAIL: test id not free, or range_traced missing'; exit 1; }

# A snapshot-isolation writer is refused on either table, before it can commit.
snapshot_refused() {  # <isolation> <insert statement>
  db -c "BEGIN ISOLATION LEVEL $1" -c "
    DO \$\$ BEGIN
      $2;
      RAISE EXCEPTION 'FAIL: a $1 writer was accepted';
    EXCEPTION WHEN raise_exception THEN
      IF SQLERRM NOT LIKE '%needs READ COMMITTED%' THEN RAISE; END IF;
      RAISE NOTICE 'ok: $1 writer refused (%)', SQLERRM;
    END \$\$" -c 'ROLLBACK' 2>&1
}
iso_out=$(
  snapshot_refused 'REPEATABLE READ' "INSERT INTO range_traced (id_no, presence, origin, seasonal, legend, assessment_id, citation, traced_on, wkb_geometry)
    VALUES ($ID, 1, 1, 1, 'Extant (resident)', 1, 'tests/db/range-traced-race.sh', '2026-12-06', $GEOM)"
  snapshot_refused SERIALIZABLE "INSERT INTO iucn (id_no, presence, origin, seasonal, wkb_geometry) VALUES ($ID, 1, 1, 1, $GEOM)"
)
echo "--- snapshot isolation"; echo "$iso_out"
[ "$(grep -c 'ok: .* writer refused' <<<"$iso_out")" -eq 2 ] && ! grep -q 'ERROR' <<<"$iso_out" \
  || { echo 'range-traced-race.sh: FAIL (snapshot isolation)'; exit 1; }

a_out=$(mktemp); trap 'rm -f "$a_out"' EXIT
db -c 'BEGIN' \
   -c "INSERT INTO range_traced (id_no, presence, origin, seasonal, legend, assessment_id, citation, traced_on, wkb_geometry)
       VALUES ($ID, 1, 1, 1, 'Extant (resident)', 1, 'tests/db/range-traced-race.sh', '2026-12-06', $GEOM)" \
   -c "SELECT 'A: inserted, holding'" -c 'SELECT pg_sleep(5)' -c 'ROLLBACK' > "$a_out" 2>&1 &
a_pid=$!
sleep 1
b_out=$(db -c 'BEGIN' -c "SET LOCAL lock_timeout = '2s'" -c "
  DO \$\$ BEGIN
    INSERT INTO iucn (id_no, presence, origin, seasonal, wkb_geometry) VALUES ($ID, 1, 1, 1, $GEOM);
    RAISE EXCEPTION 'FAIL: B inserted while A held a traced row for the same id';
  EXCEPTION WHEN lock_not_available THEN
    RAISE NOTICE 'ok: B refused with SQLSTATE % (%)', SQLSTATE, SQLERRM;
  END \$\$" -c 'ROLLBACK' 2>&1)
b_status=$?
wait "$a_pid"; a_status=$?

echo "--- session A (exit $a_status)"; cat "$a_out"
echo "--- session B (exit $b_status)"; echo "$b_out"
if [ "$a_status" -eq 0 ] && grep -q 'A: inserted, holding' "$a_out" && [ "$b_status" -eq 0 ] && grep -q 'ok: B refused with SQLSTATE 55P03' <<<"$b_out"; then
  echo 'range-traced-race.sh: passed'
else
  echo 'range-traced-race.sh: FAIL'; exit 1
fi
