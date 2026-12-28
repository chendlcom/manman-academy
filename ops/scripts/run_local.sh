#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
export MANMAN_HOST="${MANMAN_HOST:-127.0.0.1}"
export MANMAN_PORT="${MANMAN_PORT:-8788}"
export MANMAN_DB_PATH="${MANMAN_DB_PATH:-${REPO_ROOT}/data/manman_academy.db}"
ALLOW_FLAG=()
if [[ "${MANMAN_ALLOW_UNCLAIMED_DEFAULT:-0}" == "1" ]]; then
  ALLOW_FLAG+=(--allow-unclaimed-default)
fi

mkdir -p "$(dirname "${MANMAN_DB_PATH}")"
cd "${REPO_ROOT}"
exec "${REPO_ROOT}/node_modules/.bin/tsx" backend/src/node-server.ts \
  --host "${MANMAN_HOST}" --port "${MANMAN_PORT}" --db "${MANMAN_DB_PATH}" "${ALLOW_FLAG[@]}"
