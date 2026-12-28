#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <backup-file.db.gz> [target-db-path]" >&2
  exit 1
fi

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
BACKUP_FILE="$1"
TARGET_DB="${2:-${MANMAN_DB_PATH:-${REPO_ROOT}/data/manman_academy.db}}"

if [[ ! -f "${BACKUP_FILE}" ]]; then
  echo "ERROR: Backup file not found: ${BACKUP_FILE}" >&2
  exit 1
fi

mkdir -p "$(dirname "${TARGET_DB}")"

if [[ -f "${TARGET_DB}" ]]; then
  SAFETY="${TARGET_DB}.pre-restore.$(date '+%Y%m%d-%H%M%S')"
  cp "${TARGET_DB}" "${SAFETY}"
  echo "Existing DB saved to: ${SAFETY}"
fi

TMP_RESTORE="$(mktemp "${TARGET_DB}.tmp.XXXXXX")"
trap 'rm -f "${TMP_RESTORE}"' EXIT

gzip -dc "${BACKUP_FILE}" > "${TMP_RESTORE}"

# Verify integrity before swapping in
python3 - "${TMP_RESTORE}" <<'PY'
import sqlite3
import sys

conn = sqlite3.connect(sys.argv[1])
try:
    res = conn.execute("PRAGMA integrity_check").fetchone()
    if not res or res[0] != "ok":
        raise SystemExit(f"Integrity check failed: {res}")
    print("Integrity check: ok")
finally:
    conn.close()
PY

rm -f "${TARGET_DB}-wal" "${TARGET_DB}-shm"
mv "${TMP_RESTORE}" "${TARGET_DB}"
echo "Restored ${BACKUP_FILE} -> ${TARGET_DB}. Please restart the service."
