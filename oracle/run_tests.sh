#!/usr/bin/env bash
# Endopail Oracle test run.
# 1) starts Oracle 23ai Free in Docker (first run downloads ~1 GB)
# 2) runs oracle/endopail_oracle.sql and oracle/endopail_demo.sql
# 3) starts the backend on Oracle and runs oracle/api_smoke_test.mjs
# Results are written to oracle/test_output/.
# Usage:  bash ~/Desktop/OnlineShopBackend/oracle/run_tests.sh

set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/oracle/test_output"
mkdir -p "$OUT"
cd "$ROOT"
exec > >(tee "$OUT/run.log") 2>&1

CONTAINER=endopail-oracle
IMAGE=gvenzl/oracle-free:23-slim-faststart
DB_PASS=Endopail2026

echo "== $(date) Endopail Oracle test run"

if ! docker info >/dev/null 2>&1; then
  echo "FAIL: Docker is not running. Open Docker Desktop and run this script again."
  exit 1
fi

# --- 1. Oracle container -------------------------------------------------
if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER"; then
  echo "== Starting existing container $CONTAINER"
  docker start "$CONTAINER" >/dev/null
else
  echo "== Creating container $CONTAINER (first run downloads the image)"
  docker run -d --name "$CONTAINER" -p 1521:1521 \
    -e ORACLE_PASSWORD="$DB_PASS" \
    -e APP_USER=endopail -e APP_USER_PASSWORD="$DB_PASS" \
    -v "$ROOT/oracle:/scripts" \
    "$IMAGE" >/dev/null || { echo "FAIL: docker run failed"; exit 1; }
fi

echo "== Waiting for the database (up to 5 minutes)"
for i in $(seq 1 100); do
  if docker logs "$CONTAINER" 2>&1 | grep -q "DATABASE IS READY TO USE"; then
    echo "   database ready after ~$((i * 3)) s"
    break
  fi
  sleep 3
done
docker logs "$CONTAINER" 2>&1 | grep -q "DATABASE IS READY TO USE" || { echo "FAIL: database did not start"; docker logs --tail 40 "$CONTAINER"; exit 1; }

# --- 2. SQL scripts ------------------------------------------------------
echo "== Running endopail_oracle.sql"
echo "exit" | docker exec -i "$CONTAINER" sqlplus -s "endopail/$DB_PASS@FREEPDB1" @/scripts/endopail_oracle.sql > "$OUT/schema.log" 2>&1
echo "== Running endopail_demo.sql"
echo "exit" | docker exec -i "$CONTAINER" sqlplus -s "endopail/$DB_PASS@FREEPDB1" @/scripts/endopail_demo.sql > "$OUT/demo.log" 2>&1

echo "== Invalid objects / compile errors:"
echo "exit" | docker exec -i "$CONTAINER" sqlplus -s "endopail/$DB_PASS@FREEPDB1" > "$OUT/objects.log" 2>&1 <<'SQL'
SET LINESIZE 200 PAGESIZE 100
SELECT object_type, object_name, status FROM user_objects
 WHERE object_type IN ('TABLE','TRIGGER','PROCEDURE','FUNCTION') ORDER BY 1, 2;
SELECT name, type, line, position, text FROM user_errors ORDER BY name, sequence;
SQL
grep -E "INVALID" "$OUT/objects.log" || echo "   none"
echo "== ORA-/PLS- lines in schema.log: $(grep -cE 'ORA-|PLS-|SP2-' "$OUT/schema.log")"
echo "== ORA-/PLS- lines in demo.log:   $(grep -cE 'ORA-|PLS-|SP2-' "$OUT/demo.log") (demos 3 and 6 are expected to show ORA-20001 / ORA-20003)"

# Reset to clean sample data before the API test (the demo changed some rows)
echo "exit" | docker exec -i "$CONTAINER" sqlplus -s "endopail/$DB_PASS@FREEPDB1" @/scripts/endopail_oracle.sql > "$OUT/schema_reset.log" 2>&1

# --- 3. Backend + API test -----------------------------------------------
echo "== npm install"
npm install --no-audit --no-fund > "$OUT/npm_install.log" 2>&1 || { echo "FAIL: npm install (see npm_install.log)"; exit 1; }

PORT=$(grep -E '^PORT=' .env.local 2>/dev/null | cut -d= -f2 | tr -d '"\r ')
PORT=${PORT:-5001}
echo "== Starting backend on Oracle (port $PORT)"
node --env-file=.env.local --env-file=.env.oracle src/main.js > "$OUT/backend.log" 2>&1 &
BACKEND_PID=$!
for i in $(seq 1 30); do
  grep -q "API running" "$OUT/backend.log" && break
  kill -0 "$BACKEND_PID" 2>/dev/null || break
  sleep 1
done
if ! grep -q "API running" "$OUT/backend.log"; then
  echo "FAIL: backend did not start:"; tail -30 "$OUT/backend.log"
  kill "$BACKEND_PID" 2>/dev/null
  exit 1
fi

echo "== API smoke test"
API_URL="http://127.0.0.1:$PORT/api" node "$ROOT/oracle/api_smoke_test.mjs" | tee "$OUT/api_test.log"

kill "$BACKEND_PID" 2>/dev/null
echo "== Done. Results are in oracle/test_output/. The Oracle container is still running for you."
