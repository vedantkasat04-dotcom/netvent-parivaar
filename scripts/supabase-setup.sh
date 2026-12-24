#!/usr/bin/env bash
# Sets up the new Supabase database NOW, while Neon is paused:
#   1) creates all current tables  2) loads the August backup  3) adds the password-reset table
# Run from the repo folder on your Mac:
#   SUPABASE_URL='postgresql://...pooler.supabase.com:5432/postgres' BACKUP_DIR='/path/to/2026-08-15T02:28Z/netvent_db' bash scripts/supabase-setup.sh
set -euo pipefail
: "${SUPABASE_URL:?Set SUPABASE_URL to the Supabase Session pooler string}"
: "${BACKUP_DIR:?Set BACKUP_DIR to the folder named netvent_db inside the August backup}"

# Safety checks before touching anything
[ -f "$BACKUP_DIR/toc.dat" ] || { echo "STOP: BACKUP_DIR does not look like the netvent_db backup folder (no toc.dat inside)."; exit 1; }
if [ "$(printf '%s' "$SUPABASE_URL" | tr -cd '@' | wc -c | tr -d ' ')" != "1" ]; then
  echo "STOP: the connection string must contain exactly one @ sign. Your password probably has an @ or # in it."
  echo "      Reset the Supabase password to letters and numbers only and try again."; exit 1
fi
psql "$SUPABASE_URL" -Atc "select 'connected to ' || current_database()" || { echo "STOP: cannot connect to Supabase. Check the password."; exit 1; }

echo "1/4  Creating tables"
pnpm install --prod=false >/dev/null 2>&1 || true
DATABASE_URL="$SUPABASE_URL" pnpm --filter @workspace/db exec drizzle-kit push --force --config ./drizzle.config.ts

echo "2/4  Loading the August backup (some harmless warnings are normal)"
pg_restore --no-owner --no-privileges --data-only -d "$SUPABASE_URL" "$BACKUP_DIR" || true

echo "3/4  Adding the password-reset table"
psql "$SUPABASE_URL" -v ON_ERROR_STOP=1 -q <<'SQL'
create table if not exists password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
SQL

echo "4/4  Row counts now in Supabase"
for t in $(psql "$SUPABASE_URL" -Atc "select tablename from pg_tables where schemaname='public' order by 1"); do
  printf "%-28s %s\n" "$t" "$(psql "$SUPABASE_URL" -Atc "select count(*) from public.\"$t\"")"
done
echo "DONE. users should show 16. Now set DATABASE_URL on Render."
