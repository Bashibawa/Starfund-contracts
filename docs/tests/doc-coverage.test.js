/**
 * Regression tests for the exported pub fn documentation coverage script (Issue #600).
 *
 * Run: npm test (from the docs/ directory)
 */
"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const {
  extractPubFns,
  findMissingDocs,
  checkDocCoverage,
} = require("../../scripts/check-doc-coverage.js");

describe("doc coverage script", () => {
  it("extracts pub fn names including multiline signatures", () => {
    const src = `
      pub fn init(
        env: Env,
        admin: Address,
      ) {}
      fn internal_helper() {}
      pub fn get_escrow(env: Env) -> InvoiceEscrow {}
    `;
    assert.deepEqual(extractPubFns(src), ["init", "get_escrow"]);
  });

  it("detects undocumented pub fn names", () => {
    const missing = findMissingDocs(
      ["init", "get_escrow", "undocumented_fn"],
      ["# Read API\n`get_escrow`", "# Lifecycle\n`init`"]
    );
    assert.deepEqual(missing, ["undocumented_fn"]);
  });

  it("verifies every pub fn in escrow/src/lib.rs is documented", () => {
    const repoRoot = path.resolve(__dirname, "..", "..");
    const { total, missing } = checkDocCoverage({ repoRoot });
    assert.ok(total > 0, "expected at least one exported pub fn");
    assert.deepEqual(
      missing,
      [],
      `Missing documentation for pub fn(s): ${missing.join(", ")}`
    );
  });
});
