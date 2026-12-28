#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DB_PATH="${MANMAN_DB_PATH:-${REPO_ROOT}/data/manman_academy.db}"
BACKUP_DIR="${MANMAN_BACKUP_DIR:-${REPO_ROOT}/backups}"
RETENTION_DAYS="${MANMAN_BACKUP_RETENTION_DAYS:-30}"

if [[ ! -f "${DB_PATH}" ]]; then
  echo "ERROR: Database not found at ${DB_PATH}" >&2
  exit 1
fi

mkdir -p "${BACKUP_DIR}"
STAMP="$(date '+%Y%m%d-%H%M%S')"
TMP_DB="${BACKUP_DIR}/manman_academy-${STAMP}.db"
OUT_GZ="${TMP_DB}.gz"

# Use SQLite online backup API so WAL mode databases stay consistent without stopping the server
python3 - "${DB_PATH}" "${TMP_DB}" <<'PY'
import sqlite3
import sys

src_path, dst_path = sys.argv[1], sys.argv[2]
src = sqlite3.connect(src_path, timeout=30)
dst = sqlite3.connect(dst_path)
try:
    with dst:
        src.backup(dst)
finally:
    dst.close()
    src.close()
PY

gzip -f "${TMP_DB}"
echo "Backup created: ${OUT_GZ} ($(du -h "${OUT_GZ}" | cut -f1))"

find "${BACKUP_DIR}" -name 'manman_academy-*.db.gz' -type f -mtime "+${RETENTION_DAYS}" -delete
echo "Retention cleanup done (> ${RETENTION_DAYS} days)."
