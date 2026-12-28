#!/usr/bin/env bash
set -euo pipefail

# Cloudflare D1 initialization & migration script for 慢慢学院 (manman-academy).
# Usage:
#   ./ops/scripts/cf_init_d1.sh [--local | --remote] [--db-name manman-academy-db] [--config wrangler.toml]

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MODE="--local"
DB_NAME="manman-academy-db"
CONFIG_PATH="${REPO_ROOT}/wrangler.toml"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --local)
      MODE="--local"
      shift
      ;;
    --remote)
      MODE="--remote"
      shift
      ;;
    --db-name)
      DB_NAME="$2"
      shift 2
      ;;
    --config)
      CONFIG_PATH="$2"
      shift 2
      ;;
    -h|--help)
      echo "Usage: $0 [--local | --remote] [--db-name NAME] [--config PATH]"
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      exit 1
      ;;
  esac
done

if [[ ! -f "${CONFIG_PATH}" ]]; then
  echo "ERROR: wrangler config not found: ${CONFIG_PATH}" >&2
  echo "Copy ops/deploy/wrangler.toml.example to wrangler.toml and set your real database_id first." >&2
  exit 1
fi

if [[ "${MODE}" == "--remote" ]] && grep -q "REPLACE_WITH_YOUR_D1_DATABASE_ID" "${CONFIG_PATH}"; then
  echo "ERROR: ${CONFIG_PATH} still contains REPLACE_WITH_YOUR_D1_DATABASE_ID." >&2
  echo "Run 'npx wrangler d1 create ${DB_NAME}' and replace database_id before using --remote." >&2
  exit 1
fi

echo "==> Applying D1 migrations (${MODE}) on ${DB_NAME} using ${CONFIG_PATH}"
CI=true WRANGLER_HIDE_BANNER=true npx --yes wrangler d1 migrations apply "${DB_NAME}" "${MODE}" --config "${CONFIG_PATH}" </dev/null

echo "==> Verifying tables and public seed counts"
VERIFY_SQL="
SELECT
  (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name != 'd1_migrations') AS tables,
  (SELECT COUNT(*) FROM sqlite_master WHERE type='index' AND sql IS NOT NULL) AS indexes,
  (SELECT COUNT(*) FROM cms_stages) AS cms_stages,
  (SELECT COUNT(*) FROM cms_islands) AS cms_islands,
  (SELECT COUNT(*) FROM cms_nodes) AS cms_nodes,
  (SELECT COUNT(*) FROM cms_items) AS cms_items,
  (SELECT COUNT(*) FROM site_settings) AS site_settings,
  (SELECT COUNT(*) FROM families) AS families,
  (SELECT COUNT(*) FROM learners) AS learners,
  (SELECT COUNT(*) FROM attempts) AS attempts;
"
CI=true WRANGLER_HIDE_BANNER=true npx --yes wrangler d1 execute "${DB_NAME}" "${MODE}" --config "${CONFIG_PATH}" --command "${VERIFY_SQL}" </dev/null
echo "==> Done."
