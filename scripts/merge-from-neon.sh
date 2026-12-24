#!/usr/bin/env bash
# Run AFTER Neon is unpaused (when its monthly limit resets). Copies everything that Neon has
# and Supabase does not, WITHOUT overwriting anything already in Supabase.
#   NEON_URL='...' SUPABASE_URL='...' bash scripts/merge-from-neon.sh
set -euo pipefail
: "${NEON_URL:?}" "${SUPABASE_URL:?}"
OUT="neon-data-$(date +%Y%m%d-%H%M).sql"
echo "1/3  Backing up Neon data to $OUT (keep it)"
pg_dump --data-only --schema=public --no-owner --no-privileges --column-inserts --on-conflict-do-nothing "$NEON_URL" -f "$OUT"
echo "2/3  Merging into Supabase (rows that already exist are skipped)"
psql "$SUPABASE_URL" -q -f "$OUT" 2>&1 | grep -v "^$" | tail -20 || true
echo "3/3  Row counts: Neon vs Supabase"
printf "%-28s %8s %8s\n" TABLE NEON SUPABASE
for t in $(psql "$NEON_URL" -Atc "select tablename from pg_tables where schemaname='public' order by 1"); do
  printf "%-28s %8s %8s\n" "$t" "$(psql "$NEON_URL" -Atc "select count(*) from public.\"$t\"")" "$(psql "$SUPABASE_URL" -Atc "select count(*) from public.\"$t\"" 2>/dev/null || echo -)"
done
echo "Supabase should have the same or MORE rows than Neon (it may include sign-ups made after the switch)."
