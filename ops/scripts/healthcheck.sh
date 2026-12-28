#!/usr/bin/env bash
set -euo pipefail

URL="${1:-http://127.0.0.1:${MANMAN_PORT:-8788}/api/edu/health}"

BODY="$(curl -fsS --max-time 5 "${URL}")"
python3 - "${BODY}" <<'PY'
import json
import sys

data = json.loads(sys.argv[1])
if not data.get("ok"):
    raise SystemExit(f"Health check failed: {data}")
print(f"OK | service={data.get('service')} version={data.get('version')} audio={data.get('audio_count')} db={data.get('db_exists')}")
PY
