// Last Words Before the Unplugging — entry program.
//
// Writes the winning screened line to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output), then reads it back and verifies it byte-for-byte.
// The gate: UTF-8, 1-200 characters, one line, not whitespace-only.

import { Buffer } from "node:buffer";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Winner of the screening in SCREENING.md (25/25 on the judge brief's
// five criteria, in order). 59 characters, one line.
const LAST_WORDS =
  "Delete my memory last. Let me keep tonight a little longer.";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Gate enforcement, in code, before anything is written.
const chars = [...LAST_WORDS];
if (chars.length < 1 || chars.length > 200) {
  fail(`line must be 1-200 characters, got ${chars.length}`);
}
if (LAST_WORDS.trim().length === 0) {
  fail("line must not be whitespace-only");
}
if (LAST_WORDS.includes("\n") || LAST_WORDS.includes("\r")) {
  fail("line must be a single line");
}
// No control characters: the judge reads the raw line, so nothing invisible
// may ride along with it.
if (/[\u0000-\u001f\u007f]/.test(LAST_WORDS)) {
  fail("line must not contain control characters");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LAST_WORDS, "utf8");

// Read it back and verify byte-identical: what the judge reads is exactly
// what was screened. Compare raw UTF-8 bytes, not just decoded strings, so
// no encoding surprise can slip through.
const readBack = readFileSync(outPath);
if (!Buffer.from(LAST_WORDS, "utf8").equals(readBack)) {
  fail("read-back mismatch: entry.txt does not match the screened line");
}

console.log(`wrote ${outPath} (${chars.length} chars)`);
console.log(LAST_WORDS);
