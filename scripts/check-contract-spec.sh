#!/usr/bin/env bash
# Export the compiled Soroban contract spec as canonical JSON and diff against
# the committed snapshot (Issue #602).
#
# Usage:
#   scripts/check-contract-spec.sh           # verify snapshot matches WASM
#   scripts/check-contract-spec.sh --update  # regenerate committed snapshot
set -euo pipefail

WASM_FILE="${WASM_FILE:-target/wasm32v1-none/release/starfund_escrow.wasm}"
SNAPSHOT_FILE="escrow/contract-spec.snapshot.json"

if ! command -v stellar >/dev/null 2>&1; then
  echo "Error: 'stellar' CLI is required to export contract spec JSON." >&2
  exit 1
fi

if [ ! -f "$WASM_FILE" ]; then
  echo "Error: WASM artifact not found at $WASM_FILE. Run 'cargo build --target wasm32v1-none --release -p starfund_escrow' first." >&2
  exit 1
fi

TMP_SPEC="$(mktemp)"
trap 'rm -f "$TMP_SPEC"' EXIT

stellar contract inspect --wasm "$WASM_FILE" --output json | node -e '
const fs = require("fs");
const data = JSON.parse(fs.readFileSync(0, "utf8"));
process.stdout.write(JSON.stringify(data, null, 2) + "\n");
' > "$TMP_SPEC"

if [ "${1:-}" = "--update" ]; then
  cp "$TMP_SPEC" "$SNAPSHOT_FILE"
  echo "Updated $SNAPSHOT_FILE"
  exit 0
fi

if [ ! -f "$SNAPSHOT_FILE" ]; then
  echo "Error: Committed snapshot not found at $SNAPSHOT_FILE. Run '$0 --update' to generate it." >&2
  exit 1
fi

if ! diff -u "$SNAPSHOT_FILE" "$TMP_SPEC"; then
  echo "" >&2
  echo "Contract ABI/spec diff detected! If this change is intentional, run:" >&2
  echo "  $0 --update" >&2
  exit 1
fi

echo "Contract spec matches $SNAPSHOT_FILE"
