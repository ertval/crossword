import { readFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import crosswordSolver from './crosswordSolver.js';

// ═══════════════════════════════════════════════════════════════════════
//  LOAD TEST DATA FROM JSON FILES AT STARTUP
// ═══════════════════════════════════════════════════════════════════════

const __dir = dirname(fileURLToPath(import.meta.url));

/**
 * @typedef {{ id?: number, name: string, puzzle: *, words: *, expected: string, note?: string }} TestCase
 */

/**
 * Load and parse a JSON file relative to this script's directory.
 *
 * @param {string} filename
 * @returns {TestCase[]}
 */
const loadJSON = (filename) =>
  JSON.parse(readFileSync(resolve(__dir, filename), 'utf-8'));

/** @type {TestCase[]} - 12 cases directly from audit.md */
const auditCases = loadJSON('audit.test.json');

/** @type {TestCase[]} - 5 additional edge cases */
const edgeCases = loadJSON('edge.test.json');

// ═══════════════════════════════════════════════════════════════════════
//  SHARED UTILITIES
// ═══════════════════════════════════════════════════════════════════════

/**
 * Format elapsed milliseconds as a terse human-readable string.
 * < 1 000 ms → "142.30 ms"   ≥ 1 000 ms → "1.24 s"
 *
 * @param {number} ms
 * @returns {string}
 */
const formatElapsed = (ms) =>
  ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms.toFixed(2)} ms`;

/**
 * Run the solver, printing directly to stdout, and return elapsed ms.
 *
 * @param {*} puzzle
 * @param {*} words
 * @returns {number}
 */
const solveAndTime = (puzzle, words) => {
  const t0 = performance.now();
  crosswordSolver(puzzle, words);
  return performance.now() - t0;
};

/**
 * Run the solver silently and return its captured console.log output.
 *
 * @param {*} puzzle
 * @param {*} words
 * @returns {string}
 */
const captureOutput = (puzzle, words) => {
  const logs = [];
  const orig = console.log;
  console.log = (...args) => logs.push(args.join(' '));
  crosswordSolver(puzzle, words);
  console.log = orig;
  return logs.join('\n');
};

// ═══════════════════════════════════════════════════════════════════════
//  MODE 1 — Interactive display: node main.js <id> | all
// ═══════════════════════════════════════════════════════════════════════

/**
 * Pretty-print one case's input, live solver output, and elapsed time.
 *
 * @param {string} title
 * @param {*} puzzle
 * @param {*} words
 * @param {string} [label] - Optional source hint shown in header.
 */
const printCaseBlock = (title, puzzle, words, label = '') => {
  const headerSuffix = label ? ` \x1b[90m(${label})\x1b[0m\x1b[36m` : '';
  console.log(`\n\x1b[36m═══════════════════════════════════════════${headerSuffix}\x1b[0m`);
  console.log(`\x1b[33m${title}\x1b[0m`);
  console.log('\x1b[90m─────────────────────────────────────────\x1b[0m');

  if (typeof puzzle === 'string' && puzzle.length > 0) {
    const rows = puzzle.split('\n');
    const dims = `${rows.length} rows × ${rows[0].length} cols`;
    console.log(`\x1b[90m[Input Puzzle — numbered grid (${dims})  digits = word-start count  ·  dots = blocked cell]\x1b[0m`);
    for (const row of rows) console.log(`\x1b[90m  ${row}\x1b[0m`);
  } else {
    console.log(`\x1b[90m[Input Puzzle]\x1b[0m ${JSON.stringify(puzzle)}`);
  }

  const wordsDisplay = Array.isArray(words)
    ? `[ ${words.join(', ')} ]  (${words.length} words)`
    : String(words);
  console.log(`\n\x1b[90m[Input Words]\x1b[0m ${wordsDisplay}`);

  console.log(`\n\x1b[32m── Solved ────────────────────────────────\x1b[0m`);
  const elapsed = solveAndTime(puzzle, words);
  console.log(`\x1b[90m⏱  ${formatElapsed(elapsed)}\x1b[0m`);
  console.log('\x1b[36m═══════════════════════════════════════════\x1b[0m');
};

/**
 * Run a single audit case by its ID.
 *
 * @param {number} id
 */
const runAuditCase = (id) => {
  const tc = auditCases.find((c) => c.id === id);
  if (!tc) {
    console.error(`\x1b[31m❌ Audit case ${id} not found. Valid range: 1–${auditCases.length}.\x1b[0m`);
    return;
  }
  printCaseBlock(tc.name, tc.puzzle, tc.words);
};

// ═══════════════════════════════════════════════════════════════════════
//  MODE 2 — Automated test suite: node main.js test
// ═══════════════════════════════════════════════════════════════════════

/**
 * Assert one test case against its expected output, mutating `state`.
 *
 * @param {{ passed: number, failed: number, failures: object[] }} state
 * @param {TestCase} tc
 */
const assertCase = (state, tc) => {
  const output = captureOutput(tc.puzzle, tc.words);
  if (output === tc.expected) {
    state.passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${tc.name}`);
  } else {
    state.failed++;
    state.failures.push(tc);
    console.log(`  \x1b[31m✗\x1b[0m ${tc.name}`);
    console.log(`    \x1b[90mExpected: ${JSON.stringify(tc.expected)}\x1b[0m`);
    console.log(`    \x1b[91mGot:      ${JSON.stringify(output)}\x1b[0m`);
  }
};

const runTestSuite = () => {
  const state = { passed: 0, failed: 0, failures: [] };

  // Audit cases — split by those with a valid expected grid vs "Error"
  const validCases = auditCases.filter((c) => c.expected !== 'Error');
  const errorCases = auditCases.filter((c) => c.expected === 'Error');

  console.log(`\n\x1b[33m━━━ Valid Puzzles (${validCases.length} cases) ━━━\x1b[0m`);
  for (const tc of validCases) assertCase(state, tc);

  console.log(`\n\x1b[33m━━━ Error Cases from audit.md (${errorCases.length} cases) ━━━\x1b[0m`);
  for (const tc of errorCases) assertCase(state, tc);

  console.log(`\n\x1b[33m━━━ Additional Edge Cases (${edgeCases.length} cases) ━━━\x1b[0m`);
  for (const tc of edgeCases) assertCase(state, tc);

  // Summary
  const total = state.passed + state.failed;
  const allOk = state.failed === 0;
  const colour = allOk ? '\x1b[32m' : '\x1b[31m';

  console.log('\n\x1b[36m════════════════════════════════════════\x1b[0m');
  console.log(`${colour}  Results: ${state.passed} passed, ${state.failed} failed, ${total} total\x1b[0m`);
  console.log('\x1b[36m════════════════════════════════════════\x1b[0m');

  if (state.failures.length > 0) {
    console.log('\n\x1b[31mFailed tests:\x1b[0m');
    for (const f of state.failures) console.log(`  • ${f.name}`);
  }

  process.exit(allOk ? 0 : 1);
};

// ═══════════════════════════════════════════════════════════════════════
//  MODE 3 — Solve from a puzzle JSON file: node main.js file <path>
// ═══════════════════════════════════════════════════════════════════════

/**
 * @param {string} filePath
 */
const runFromFile = (filePath) => {
  let raw;
  try {
    raw = readFileSync(filePath, 'utf-8');
  } catch {
    console.error(`\x1b[31m❌ Cannot read file: ${filePath}\x1b[0m`);
    process.exit(1);
  }

  let puzzle, words;
  try {
    ({ puzzle, words } = JSON.parse(raw));
  } catch {
    console.error('\x1b[31m❌ Invalid JSON. Expected: { "puzzle": "...", "words": ["..."] }\x1b[0m');
    process.exit(1);
  }

  if (typeof puzzle !== 'string' || !Array.isArray(words)) {
    console.error('\x1b[31m❌ JSON must have string "puzzle" and array "words".\x1b[0m');
    process.exit(1);
  }

  const filename = filePath.replace(/.*[/\\]/, '');
  printCaseBlock(`File: ${filename}`, puzzle, words, `file: ${filePath}`);
};

// ═══════════════════════════════════════════════════════════════════════
//  ENTRY POINT
// ═══════════════════════════════════════════════════════════════════════

const printHelp = () => {
  console.log(`
\x1b[32m[ crosswordSolver — Unified CLI Runner ]\x1b[0m

\x1b[33mUsage:\x1b[0m
  node main.js \x1b[36m<id>\x1b[0m               Run a specific audit case (1–${auditCases.length}) with input, output, and timing
  node main.js \x1b[36mall\x1b[0m               Run all ${auditCases.length} audit cases sequentially
  node main.js \x1b[36mtest\x1b[0m              Run the full test suite (${auditCases.length + edgeCases.length} assertions, pass/fail report)
  node main.js \x1b[36mfile <path>\x1b[0m       Solve a puzzle from a JSON file

\x1b[33mPuzzle file format (JSON):\x1b[0m
  {
    "puzzle": "2001\\n0..0\\n1000\\n0..0",
    "words": ["casa", "alan", "ciao", "anta"]
  }

\x1b[33mTest data files:\x1b[0m
  audit.test.json   — ${auditCases.length} cases from audit.md (with expected outputs)
  edge.test.json    — ${edgeCases.length} additional edge cases

\x1b[33mExamples:\x1b[0m
  node main.js 1
  node main.js all
  node main.js test
  node main.js file sample.json
`);
};

const main = () => {
  const [,, arg, extra] = process.argv;

  if (!arg) { printHelp(); return; }

  const lower = arg.toLowerCase();

  if (lower === 'test') { runTestSuite(); return; }

  if (lower === 'all') {
    for (const c of auditCases) runAuditCase(c.id);
    return;
  }

  if (lower === 'file') {
    if (!extra) {
      console.error('\x1b[31m❌ Please provide a file path: node main.js file <path>\x1b[0m');
      process.exit(1);
    }
    runFromFile(extra);
    return;
  }

  const num = Number.parseInt(arg, 10);
  if (Number.isNaN(num) || num < 1 || num > auditCases.length) {
    console.error(`\x1b[31m❌ Invalid argument. Provide a number (1–${auditCases.length}), "all", "test", or "file <path>".\x1b[0m`);
    process.exit(1);
  }

  runAuditCase(num);
};

main();
