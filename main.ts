import {
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

// One sentence: the funniest excuse for missing a deadline.
// Deterministic: the same line on every run, no randomness, no
// network, no clock, no reads outside this repository.
const line =
  "I had it done by noon, then my toddler renamed the file 'dinosaur_final_FINAL2' and I spent the afternoon negotiating its return.";

// --- Strict input validation: fail loudly on bad input. ---
// The gate requires /output/entry.txt to be UTF-8 text of 1-140
// characters, not only whitespace, in a single sentence.
if (typeof line !== "string" || line.length === 0) {
  throw new Error("entry line must be a non-empty string");
}
if (line.length > 140) {
  throw new Error(`entry line is ${line.length} chars, over the 140-char gate`);
}
if (line.trim().length === 0) {
  throw new Error("entry line must not be only whitespace");
}
if (line !== line.trim()) {
  throw new Error("entry line must not have leading or trailing whitespace");
}
if (/[\r\n]/.test(line)) {
  throw new Error("entry line must be a single line with no line breaks");
}
if (/[\u0000-\u001f\u007f]/.test(line)) {
  throw new Error("entry line must not contain control characters");
}
// Exactly one sentence: a single terminal period, and no other
// sentence-ending punctuation anywhere in the line.
const terminators = line.match(/[.!?]/g) ?? [];
if (terminators.length !== 1 || !line.endsWith(".")) {
  throw new Error("entry line must be exactly one sentence ending with '.'");
}

// --- Write, honoring MAKEFUN_OUTPUT_DIR when set. ---
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
if (typeof outDir !== "string" || outDir.trim().length === 0) {
  throw new Error("MAKEFUN_OUTPUT_DIR must not be empty when set");
}
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, line, "utf8");

// --- Read back and verify byte identity before exiting. ---
const written = readFileSync(outPath, "utf8");
if (written !== line) {
  throw new Error(
    `verification failed: ${outPath} does not byte-match the entry line`,
  );
}
const writtenBytes = readFileSync(outPath);
if (
  writtenBytes.length !== Buffer.byteLength(line, "utf8") ||
  !writtenBytes.equals(Buffer.from(line, "utf8"))
) {
  throw new Error(`verification failed: ${outPath} bytes differ from entry line`);
}
