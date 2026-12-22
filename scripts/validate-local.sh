#!/usr/bin/env bash
# Reproducible local validation entrypoint (Issues #355, #592)
set -euo pipefail

echo "=== 1. Checking Rust code formatting ==="
cargo fmt -p starfund_escrow -- --check

echo "=== 2. Running Clippy linter ==="
cargo clippy -p starfund_escrow -- -D warnings
cargo clippy -p starfund_escrow --all-targets -- -D warnings

echo "=== 3. Building and running unit & integration tests ==="
cargo build
cargo test

echo "=== 4. Checking Rustdoc warnings ==="
RUSTDOCFLAGS="-D warnings" cargo doc --no-deps -p starfund_escrow

echo "=== 5. Building WASM and checking size budget ==="
cargo build --target wasm32v1-none --release -p starfund_escrow
WASM_FILE="target/wasm32v1-none/release/starfund_escrow.wasm"
MAX_BYTES=65536
ACTUAL_BYTES=$(stat -c%s "$WASM_FILE" 2>/dev/null || wc -c < "$WASM_FILE")
echo "Release WASM size: $ACTUAL_BYTES bytes (hard budget: $MAX_BYTES bytes)"
if [ "$ACTUAL_BYTES" -gt "$MAX_BYTES" ]; then
  echo "Error: WASM size exceeds budget of $MAX_BYTES bytes"
  exit 1
fi

echo "=== 5. Checking exported function documentation coverage ==="
if [ -f "scripts/check-doc-coverage.js" ]; then
  node scripts/check-doc-coverage.js
fi

echo "=== Local validation passed successfully! ==="
