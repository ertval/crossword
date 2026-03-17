import { readFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import crosswordSolver from './crosswordSolver.js';

// ═══════════════════════════════════════════════════════════════════════
//  LOAD BUILT-IN TEST FILES
// ═══════════════════════════════════════════════════════════════════════

const __dir = dirname(fileURLToPath(import.meta.url));

/**
 * @typedef {{ id: number, name: string, puzzle: *, words: *, expected: string, note?: string }} TestCase
 */

/**
 * Load and JSON-parse a file relative to this script's directory.
 *
 * @param {string} filename
 * @returns {TestCase[]}
 */
const loadJSON = (filename) =>
  JSON.parse(readFileSync(resolve(__dir, filename), 'utf-8'));

/** @type {TestCase[]} */
const auditCases = loadJSON('audit.test.json');

/** @type {TestCase[]} */
const edgeCases = loadJSON('edge.test.json');

// ═══════════════════════════════════════════════════════════════════════
//  SHARED UTILITIES
// ═══════════════════════════════════════════════════════════════════════

/** @param {number} ms @returns {string} */
const formatElapsed = (ms) =>
  ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms.toFixed(2)} ms`;

/**
 * Run the solver silently and return its console.log output as a string.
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
//  DISPLAY — side-by-side puzzle / solved layout
// ═══════════════════════════════════════════════════════════════════════

/**
 * Pretty-print: words first, then numbered puzzle | solved grid side by side,
 * then grid dimensions and elapsed time below.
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

  // ── Words ───────────────────────────────────────────────────────────
  const wordsDisplay = Array.isArray(words)
    ? `[ ${words.join(', ')} ]  (${words.length} words)`
    : String(words);
  console.log(`\x1b[90m[Input Words]\x1b[0m  ${wordsDisplay}\n`);

  // ── Side-by-side: [Input Puzzle] │ [Solved] ─────────────────────────
  if (typeof puzzle === 'string' && puzzle.length > 0) {
    const puzzleRows = puzzle.split('\n');

    const t0 = performance.now();
    const solvedOutput = captureOutput(puzzle, words);
    const elapsed = performance.now() - t0;

    const solvedRows = solvedOutput.split('\n');
    const maxRows = Math.max(puzzleRows.length, solvedRows.length);
    const isError = solvedOutput === 'Error';
    const leftWidth = Math.max(...puzzleRows.map((r) => r.length), '[Input Puzzle]'.length) + 4;

    console.log(`\x1b[90m  ${'[Input Puzzle]'.padEnd(leftWidth)} │\x1b[0m  \x1b[32m[Solved]\x1b[0m`);
    console.log(`\x1b[90m  ${'─'.repeat(leftWidth + 1)}┼${'─'.repeat(leftWidth)}\x1b[0m`);

    for (let i = 0; i < maxRows; i++) {
      const leftCell  = (puzzleRows[i] ?? '').padEnd(leftWidth);
      const rightCell = solvedRows[i] ?? '';
      console.log(`\x1b[90m  ${leftCell} │\x1b[0m  ${isError ? '\x1b[31m' : '\x1b[97m'}${rightCell}\x1b[0m`);
    }

    const dims = `${puzzleRows.length} rows × ${puzzleRows[0].length} cols`;
    console.log(`\n\x1b[90m  Grid: ${dims}  ·  digits = word-start count  ·  dots = blocked cell\x1b[0m`);
    console.log(`\x1b[90m  ⏱  ${formatElapsed(elapsed)}\x1b[0m`);
  } else {
    console.log(`\x1b[90m[Input Puzzle]\x1b[0m  ${JSON.stringify(puzzle)}`);
    const t0 = performance.now();
    const solvedOutput = captureOutput(puzzle, words);
    const elapsed = performance.now() - t0;
    console.log(`\x1b[90m[Solved]\x1b[0m  \x1b[31m${solvedOutput}\x1b[0m`);
    console.log(`\x1b[90m  ⏱  ${formatElapsed(elapsed)}\x1b[0m`);
  }

  console.log('\x1b[36m═══════════════════════════════════════════\x1b[0m');
};

// ═══════════════════════════════════════════════════════════════════════
//  GENERALISED CASE RUNNER — works for any TestCase[] list
// ═══════════════════════════════════════════════════════════════════════

/**
 * Display one (`idArg` = number) or all (`idArg` = 'all') cases from a list.
 *
 * @param {TestCase[]} cases
 * @param {string} idArg  - A numeric id string or 'all'.
 * @param {string} prefix - Label prefix shown in the title, e.g. 'Audit' or 'Edge'.
 */
const runCases = (cases, idArg = 'all', prefix) => {
  if (idArg.toLowerCase() === 'all') {
    for (const tc of cases) {
      printCaseBlock(`${prefix} ${tc.id}: ${tc.name}`, tc.puzzle, tc.words);
    }
    return;
  }

  const num = Number.parseInt(idArg, 10);
  if (Number.isNaN(num)) {
    console.error(`\x1b[31m❌ Invalid id "${idArg}". Use a number or "all".\x1b[0m`);
    process.exit(1);
  }

  const tc = cases.find((c) => c.id === num);
  if (!tc) {
    const validIds = cases.map((c) => c.id).join(', ');
    console.error(`\x1b[31m❌ Case ${num} not found in ${prefix} cases. Valid IDs: ${validIds}\x1b[0m`);
    process.exit(1);
  }

  printCaseBlock(`${prefix} ${tc.id}: ${tc.name}`, tc.puzzle, tc.words);
};

// ═══════════════════════════════════════════════════════════════════════
//  TEST SUITE — assertion mode
// ═══════════════════════════════════════════════════════════════════════

/**
 * @param {{ passed: number, failed: number, failures: object[] }} state
 * @param {TestCase} tc
 * @param {string} label
 */
const assertCase = (state, tc, label) => {
  const output = captureOutput(tc.puzzle, tc.words);
  const displayName = `${label}: ${tc.name}`;
  if (output === tc.expected) {
    state.passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${displayName}`);
  } else {
    state.failed++;
    state.failures.push({ displayName, expected: tc.expected, output });
    console.log(`  \x1b[31m✗\x1b[0m ${displayName}`);
    console.log(`    \x1b[90mExpected: ${JSON.stringify(tc.expected)}\x1b[0m`);
    console.log(`    \x1b[91mGot:      ${JSON.stringify(output)}\x1b[0m`);
  }
};

const runTestSuite = () => {
  const state = { passed: 0, failed: 0, failures: [] };
  const valid = auditCases.filter((c) => c.expected !== 'Error');
  const errors = auditCases.filter((c) => c.expected === 'Error');

  console.log(`\n\x1b[33m━━━ Valid Puzzles (${valid.length} audit cases) ━━━\x1b[0m`);
  for (const tc of valid)  assertCase(state, tc, `Audit ${tc.id}`);

  console.log(`\n\x1b[33m━━━ Error Cases (${errors.length} audit cases) ━━━\x1b[0m`);
  for (const tc of errors) assertCase(state, tc, `Audit ${tc.id}`);

  console.log(`\n\x1b[33m━━━ Edge Cases (${edgeCases.length} cases) ━━━\x1b[0m`);
  for (const tc of edgeCases) assertCase(state, tc, `Edge ${tc.id}`);

  const total = state.passed + state.failed;
  const allOk = state.failed === 0;
  const colour = allOk ? '\x1b[32m' : '\x1b[31m';

  console.log('\n\x1b[36m════════════════════════════════════════\x1b[0m');
  console.log(`${colour}  Results: ${state.passed} passed, ${state.failed} failed, ${total} total\x1b[0m`);
  console.log('\x1b[36m════════════════════════════════════════\x1b[0m');

  if (state.failures.length > 0) {
    console.log('\n\x1b[31mFailed tests:\x1b[0m');
    for (const f of state.failures) console.log(`  • ${f.displayName}`);
  }

  process.exit(allOk ? 0 : 1);
};

// ═══════════════════════════════════════════════════════════════════════
//  FILE MODE — single puzzle OR generic test array JSON
// ═══════════════════════════════════════════════════════════════════════

/**
 * Solve a single `{ puzzle, words }` file, or run cases from a
 * `[{ id, name, puzzle, words, expected }]` array file.
 *
 * @param {string} filePath
 * @param {string} [idArg] - Optional case id or 'all' (array files only).
 */
const runFromFile = (filePath, idArg) => {
  let raw;
  try {
    raw = readFileSync(filePath, 'utf-8');
  } catch {
    console.error(`\x1b[31m❌ Cannot read file: ${filePath}\x1b[0m`);
    process.exit(1);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    console.error('\x1b[31m❌ File is not valid JSON.\x1b[0m');
    process.exit(1);
  }

  const filename = filePath.replace(/.*[/\\]/, '').replace(/\.json$/i, '');

  // ── Array format: [{ id, name, puzzle, words, expected }] ────────────
  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      console.error('\x1b[31m❌ Test array is empty.\x1b[0m');
      process.exit(1);
    }
    runCases(parsed, idArg ?? 'all', filename);
    return;
  }

  // ── Single-puzzle format: { puzzle, words } ───────────────────────────
  if (typeof parsed.puzzle === 'string' && Array.isArray(parsed.words)) {
    if (idArg) {
      console.error('\x1b[33m⚠  id argument ignored — file contains a single puzzle, not an array.\x1b[0m');
    }
    printCaseBlock(`File: ${filename}`, parsed.puzzle, parsed.words, `file: ${filePath}`);
    return;
  }

  console.error('\x1b[31m❌ Unrecognised JSON format.\x1b[0m');
  console.error('   Expected: { "puzzle": "...", "words": [...] }');
  console.error('         or: [{ "id": 1, "name": "...", "puzzle": "...", "words": [...] }]');
  process.exit(1);
};

// ═══════════════════════════════════════════════════════════════════════
//  ENTRY POINT
// ═══════════════════════════════════════════════════════════════════════

const printHelp = () => {
  const auditIds = `1–${auditCases.length}`;
  const edgeIds  = `1–${edgeCases.length}`;
  const total    = auditCases.length + edgeCases.length;

  console.log(`
\x1b[32m[ crosswordSolver — Unified CLI Runner ]\x1b[0m

\x1b[33mUsage:\x1b[0m
  node main.js \x1b[36maudit  <id|all>\x1b[0m      Display audit case(s)   (IDs ${auditIds})
  node main.js \x1b[36medge   <id|all>\x1b[0m      Display edge case(s)    (IDs ${edgeIds})
  node main.js \x1b[36mfile   <path> [id|all]\x1b[0m  Solve single puzzle or run JSON test array
  node main.js \x1b[36mtest\x1b[0m                 Run full assertion suite (${total} cases, pass/fail report)

\x1b[33mShorthands:\x1b[0m
  node main.js \x1b[36m<number>\x1b[0m             Same as: audit <number>
  node main.js \x1b[36mall\x1b[0m                  Same as: audit all

\x1b[33mJSON test-array format:\x1b[0m
  [{ "id": 1, "name": "...", "puzzle": "...", "words": [...], "expected": "..." }]

\x1b[33mSingle-puzzle file format:\x1b[0m
  { "puzzle": "2001\\n0..0\\n1000\\n0..0", "words": ["casa", "alan", "ciao", "anta"] }

\x1b[33mBuilt-in test files:\x1b[0m
  audit.test.json   — ${auditCases.length} cases from audit.md
  edge.test.json    — ${edgeCases.length} additional edge + hard cases
  sample.json       — single-puzzle example

\x1b[33mExamples:\x1b[0m
  node main.js audit 3
  node main.js audit all
  node main.js edge 6
  node main.js edge all
  node main.js file sample.json
  node main.js file edge.test.json 7
  node main.js test
`);
};

const main = () => {
  const [,, arg, extra, extra2] = process.argv;

  if (!arg) { printHelp(); return; }

  const lower = arg.toLowerCase();

  // ── Named subcommands ───────────────────────────────────────────────
  if (lower === 'audit') { runCases(auditCases, extra ?? 'all', 'Audit'); return; }
  if (lower === 'edge')  { runCases(edgeCases,  extra ?? 'all', 'Edge');  return; }
  if (lower === 'test')  { runTestSuite(); return; }
  if (lower === 'file') {
    if (!extra) {
      console.error('\x1b[31m❌ Please provide a file path: node main.js file <path> [id|all]\x1b[0m');
      process.exit(1);
    }
    runFromFile(extra, extra2);
    return;
  }

  // ── Backward-compat shorthands ──────────────────────────────────────
  if (lower === 'all') { runCases(auditCases, 'all', 'Audit'); return; }

  const num = Number.parseInt(arg, 10);
  if (Number.isNaN(num) || num < 1 || num > auditCases.length) {
    console.error(`\x1b[31m❌ Unknown command "${arg}". Run without arguments to see usage.\x1b[0m`);
    process.exit(1);
  }
  runCases(auditCases, arg, 'Audit');
};

main();
