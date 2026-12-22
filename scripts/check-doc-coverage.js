#!/usr/bin/env node
/**
 * Documentation coverage check for exported StarfundEscrow functions (Issue #600).
 *
 * Verifies that every `pub fn` in `escrow/src/lib.rs` is documented in either
 * `docs/escrow-read-api.md` or `docs/escrow-lifecycle.md`.
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");

/**
 * Extract all `pub fn <name>` identifiers from Rust source text.
 * @param {string} source
 * @returns {string[]}
 */
function extractPubFns(source) {
  const names = [];
  const regex = /^\s*pub fn ([a-zA-Z0-9_]+)/gm;
  let match;
  while ((match = regex.exec(source)) !== null) {
    names.push(match[1]);
  }
  return names;
}

/**
 * Return exported function names missing from the combined documentation text.
 * @param {string[]} pubFns
 * @param {string[]} docContents
 * @returns {string[]}
 */
function findMissingDocs(pubFns, docContents) {
  const combined = docContents.join("\n");
  return pubFns.filter((name) => !new RegExp(`\\b${name}\\b`).test(combined));
}

/**
 * Run documentation coverage check against files on disk.
 * @param {{ repoRoot?: string }} [options]
 * @returns {{ total: number, missing: string[] }}
 */
function checkDocCoverage(options = {}) {
  const repoRoot = options.repoRoot || path.resolve(__dirname, "..");
  const libPath = path.join(repoRoot, "escrow", "src", "lib.rs");
  const readApiPath = path.join(repoRoot, "docs", "escrow-read-api.md");
  const lifecyclePath = path.join(repoRoot, "docs", "escrow-lifecycle.md");

  const libSource = fs.readFileSync(libPath, "utf8");
  const readApi = fs.readFileSync(readApiPath, "utf8");
  const lifecycle = fs.readFileSync(lifecyclePath, "utf8");

  const pubFns = extractPubFns(libSource);
  const missing = findMissingDocs(pubFns, [readApi, lifecycle]);
  return { total: pubFns.length, missing };
}

if (require.main === module) {
  const { total, missing } = checkDocCoverage();
  if (missing.length > 0) {
    console.error(
      `[DOC COVERAGE ERROR] ${missing.length} of ${total} exported pub fn(s) are not documented in docs/escrow-read-api.md or docs/escrow-lifecycle.md:`
    );
    for (const name of missing) {
      console.error(`  - ${name}`);
    }
    process.exit(1);
  }
  console.log(
    `All ${total} exported pub fn(s) are documented in docs/escrow-read-api.md or docs/escrow-lifecycle.md.`
  );
}

module.exports = {
  extractPubFns,
  findMissingDocs,
  checkDocCoverage,
};
