#!/usr/bin/env bash
# Copies the whole NetVent database (tables + all rows) from Neon to Supabase.
# Run on your own computer. Passwords stay in your terminal; nothing is uploaded anywhere.
#
#   NEON_URL='postgres://...neon...'  SUPABASE_URL='postgres://...pooler.supabase.com:5432/postgres'  bash scripts/migrate-db.sh
#
# Needs pg_dump and psql (Mac: brew install libpq && brew link --force libpq).
set -euo pipefail
: "${NEON_URL:?Set NEON_URL to the old Neon connection string}"
: "${SUPABASE_URL:?Set SUPABASE_URL to the new Supabase Session pooler connection string}"

OUT="netvent-backup-$(date +%Y%m%d-%H%M).sql"
echo "1/4  Backing up Neon to $OUT (keep this file safe)"
pg_dump --no-owner --no-privileges --schema=public --clean --if-exists "$NEON_URL" -f "$OUT"

echo "2/4  Restoring into Supabase"
psql "$SUPABASE_URL" -v ON_ERROR_STOP=1 -q -f "$OUT"

echo "3/4  Comparing row counts"
FAIL=0
printf "%-28s %10s %10s\n" TABLE NEON SUPABASE
for t in $(psql "$NEON_URL" -Atc "select tablename from pg_tables where schemaname='public' order by 1"); do
  a=$(psql "$NEON_URL" -Atc "select count(*) from public.\"$t\"")
  b=$(psql "$SUPABASE_URL" -Atc "select count(*) from public.\"$t\"")
  mark=""; [ "$a" != "$b" ] && { mark="  <-- MISMATCH"; FAIL=1; }
  printf "%-28s %10s %10s%s\n" "$t" "$a" "$b" "$mark"
done

if [ "$FAIL" = 0 ]; then echo "4/4  DONE. Every table matches. Now set DATABASE_URL on Render to the Supabase URL."
else echo "4/4  STOP. Some tables do not match. Do not switch Render yet."; exit 1; fi
