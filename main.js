import crosswordSolver from './crosswordSolver.js';

// ═══════════════════════════════════════════════════════════════════════
//  SHARED DATA — the 12 audit.md cases (used in both CLI and test modes)
// ═══════════════════════════════════════════════════════════════════════

/** @typedef {{ id: number, name: string, puzzle: *, words: * }} AuditCase */

/** @type {AuditCase[]} */
const auditCases = [
  {
    id: 1,
    name: 'Valid Output - Basic 4 words',
    puzzle: '2001\n0..0\n1000\n0..0',
    words: ['casa', 'alan', 'ciao', 'anta'],
  },
  {
    id: 2,
    name: 'Valid Output - Large beach puzzle (13×15)',
    puzzle: `...1...........
..1000001000...
...0....0......
.1......0...1..
.0....100000000
100000..0...0..
.0.....1001000.
.0.1....0.0....
.10000000.0....
.0.0......0....
.0.0.....100...
...0......0....
..........0....`,
    words: [
      'sun', 'sunglasses', 'suncream', 'swimming',
      'bikini', 'beach', 'icecream', 'tan',
      'deckchair', 'sand', 'seaside', 'sandals',
    ],
  },
  {
    id: 3,
    name: 'Valid Output - Food puzzle (11×11)',
    puzzle: `..1.1..1...
10000..1000
..0.0..0...
..1000000..
..0.0..0...
1000..10000
..0.1..0...
....0..0...
..100000...
....0..0...
....0......`,
    words: [
      'popcorn', 'fruit', 'flour', 'chicken', 'eggs',
      'vegetables', 'pasta', 'pork', 'steak', 'cheese',
    ],
  },
  {
    id: 4,
    name: 'Valid Output - Reversed words array (beach puzzle)',
    puzzle: `...1...........
..1000001000...
...0....0......
.1......0...1..
.0....100000000
100000..0...0..
.0.....1001000.
.0.1....0.0....
.10000000.0....
.0.0......0....
.0.0.....100...
...0......0....
..........0....`,
    words: [
      'sun', 'sunglasses', 'suncream', 'swimming',
      'bikini', 'beach', 'icecream', 'tan',
      'deckchair', 'sand', 'seaside', 'sandals',
    ].toReversed(),
  },
  {
    id: 5,
    name: 'Error - Mismatch between input words and puzzle starting cells',
    puzzle: '2001\n0..0\n2000\n0..0',
    words: ['casa', 'alan', 'ciao', 'anta'],
  },
  {
    id: 6,
    name: 'Error - Starting word count higher than 2 (value = 3)',
    puzzle: '0001\n0..0\n3000\n0..0',
    words: ['casa', 'alan', 'ciao', 'anta'],
  },
  {
    id: 7,
    name: 'Error - Duplicate words in word list',
    puzzle: '2001\n0..0\n1000\n0..0',
    words: ['casa', 'casa', 'ciao', 'anta'],
  },
  {
    id: 8,
    name: 'Error - Empty puzzle string',
    puzzle: '',
    words: ['casa', 'alan', 'ciao', 'anta'],
  },
  {
    id: 9,
    name: 'Error - Wrong format: puzzle is a number',
    puzzle: 123,
    words: ['casa', 'alan', 'ciao', 'anta'],
  },
  {
    id: 10,
    name: 'Error - Wrong format: words is a number',
    puzzle: '',
    words: 123,
  },
  {
    id: 11,
    name: 'Error - Multiple solutions (non-unique grid)',
    puzzle: '2000\n0...\n0...\n0...',
    words: ['abba', 'assa'],
  },
  {
    id: 12,
    name: 'Error - No solution possible',
    puzzle: '2001\n0..0\n1000\n0..0',
    words: ['aaab', 'aaac', 'aaad', 'aaae'],
  },
];

// ═══════════════════════════════════════════════════════════════════════
//  MODE 1 — Interactive Audit Runner (node main.js <id> | all)
// ═══════════════════════════════════════════════════════════════════════

/**
 * Pretty-print a single audit case and show its live output.
 *
 * @param {number} id - Audit case ID (1–12).
 */
const runAuditCase = (id) => {
  const testCase = auditCases.find((t) => t.id === id);
  if (!testCase) {
    console.error(`\x1b[31m❌ Test case ${id} not found. Valid range: 1–12.\x1b[0m`);
    return;
  }

  console.log(`\n\x1b[36m══════════════ AUDIT CASE ${id} ══════════════\x1b[0m`);
  console.log(`\x1b[33m${testCase.name}\x1b[0m`);
  console.log('\x1b[90m─────────────────────────────────────────\x1b[0m');

  const puzzleDisplay =
    typeof testCase.puzzle === 'string' || typeof testCase.puzzle === 'number'
      ? testCase.puzzle
      : JSON.stringify(testCase.puzzle);

  console.log(`\x1b[90m[Input Puzzle]\x1b[0m\n${puzzleDisplay}`);
  const wordsDisplay = Array.isArray(testCase.words)
    ? `[ ${testCase.words.join(', ')} ]`
    : String(testCase.words);
  console.log(`\n\x1b[90m[Input Words]\x1b[0m\n${wordsDisplay}`);
  console.log(`\n\x1b[32m[Output]\x1b[0m`);
  crosswordSolver(testCase.puzzle, testCase.words);
  console.log('\x1b[36m─────────────────────────────────────────\x1b[0m');
};

// ═══════════════════════════════════════════════════════════════════════
//  MODE 2 — Full Test Suite (node main.js test)
// ═══════════════════════════════════════════════════════════════════════

/**
 * Capture console.log output produced by `fn`.
 *
 * @param {() => void} fn - Function whose console output to capture.
 * @returns {string} Joined output lines.
 */
const captureOutput = (fn) => {
  const logs = [];
  const originalLog = console.log;
  console.log = (...args) => logs.push(args.join(' '));
  fn();
  console.log = originalLog;
  return logs.join('\n');
};

/**
 * Assert a single test case, tracking pass/fail state.
 *
 * @param {object} state - Mutable result state.
 * @param {string} name
 * @param {*} puzzle
 * @param {*} words
 * @param {string} expected
 */
const assert = (state, name, puzzle, words, expected) => {
  const output = captureOutput(() => crosswordSolver(puzzle, words));
  if (output === expected) {
    state.passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${name}`);
  } else {
    state.failed++;
    state.failures.push({ name, expected, output });
    console.log(`  \x1b[31m✗\x1b[0m ${name}`);
    console.log(`    \x1b[90mExpected: ${JSON.stringify(expected)}\x1b[0m`);
    console.log(`    \x1b[91mGot:      ${JSON.stringify(output)}\x1b[0m`);
  }
};

const runTestSuite = () => {
  const state = { passed: 0, failed: 0, failures: [] };

  // ── Section 1: Audit Cases (valid outputs) ─────────────────────────
  console.log('\n\x1b[33m━━━ Valid Puzzles (Audit Cases 1–4) ━━━\x1b[0m');

  assert(
    state,
    'Basic 4×4 puzzle (casa/alan/ciao/anta)',
    '2001\n0..0\n1000\n0..0',
    ['casa', 'alan', 'ciao', 'anta'],
    'casa\ni..l\nanta\no..n',
  );

  assert(
    state,
    'Large beach-themed puzzle (13×15)',
    `...1...........
..1000001000...
...0....0......
.1......0...1..
.0....100000000
100000..0...0..
.0.....1001000.
.0.1....0.0....
.10000000.0....
.0.0......0....
.0.0.....100...
...0......0....
..........0....`,
    [
      'sun', 'sunglasses', 'suncream', 'swimming',
      'bikini', 'beach', 'icecream', 'tan',
      'deckchair', 'sand', 'seaside', 'sandals',
    ],
    `...s...........
..sunglasses...
...n....u......
.s......n...s..
.w....deckchair
bikini..r...n..
.m.....seaside.
.m.b....a.a....
.icecream.n....
.n.a......d....
.g.c.....tan...
...h......l....
..........s....`,
  );

  assert(
    state,
    'Food-themed puzzle (11×11)',
    `..1.1..1...
10000..1000
..0.0..0...
..1000000..
..0.0..0...
1000..10000
..0.1..0...
....0..0...
..100000...
....0..0...
....0......`,
    [
      'popcorn', 'fruit', 'flour', 'chicken', 'eggs',
      'vegetables', 'pasta', 'pork', 'steak', 'cheese',
    ],
    `..p.f..v...
flour..eggs
..p.u..g...
..chicken..
..o.t..t...
pork..pasta
..n.s..b...
....t..l...
..cheese...
....a..s...
....k......`,
  );

  assert(
    state,
    'Beach puzzle with reversed word list',
    `...1...........
..1000001000...
...0....0......
.1......0...1..
.0....100000000
100000..0...0..
.0.....1001000.
.0.1....0.0....
.10000000.0....
.0.0......0....
.0.0.....100...
...0......0....
..........0....`,
    [
      'sun', 'sunglasses', 'suncream', 'swimming',
      'bikini', 'beach', 'icecream', 'tan',
      'deckchair', 'sand', 'seaside', 'sandals',
    ].toReversed(),
    `...s...........
..sunglasses...
...n....u......
.s......n...s..
.w....deckchair
bikini..r...n..
.m.....seaside.
.m.b....a.a....
.icecream.n....
.n.a......d....
.g.c.....tan...
...h......l....
..........s....`,
  );

  // ── Section 2: Audit Error Cases ──────────────────────────────────
  console.log('\n\x1b[33m━━━ Error Cases (Audit Cases 5–12) ━━━\x1b[0m');

  assert(state, 'Mismatch numbered cells (2001 vs 2000 in row 3)', '2001\n0..0\n2000\n0..0', ['casa', 'alan', 'ciao', 'anta'], 'Error');
  assert(state, 'Starting word count higher than 2 (value = 3)',    '0001\n0..0\n3000\n0..0', ['casa', 'alan', 'ciao', 'anta'], 'Error');
  assert(state, 'Duplicate words in word list',                     '2001\n0..0\n1000\n0..0', ['casa', 'casa', 'ciao', 'anta'], 'Error');
  assert(state, 'Empty puzzle string',                              '', ['casa', 'alan', 'ciao', 'anta'], 'Error');
  assert(state, 'Puzzle is a number (wrong type)',                  123, ['casa', 'alan', 'ciao', 'anta'], 'Error');
  assert(state, 'Words is a number (wrong type)',                   '', 123, 'Error');
  assert(state, 'Multiple solutions (non-unique)',                  '2000\n0...\n0...\n0...', ['abba', 'assa'], 'Error');
  assert(state, 'No solution exists',                               '2001\n0..0\n1000\n0..0', ['aaab', 'aaac', 'aaad', 'aaae'], 'Error');

  // ── Section 3: Extra Edge Cases ────────────────────────────────────
  console.log('\n\x1b[33m━━━ Additional Edge Cases ━━━\x1b[0m');

  assert(state, 'Null puzzle',                       null,      ['casa'],                              'Error');
  assert(state, 'Undefined puzzle',                  undefined, ['casa'],                              'Error');
  assert(state, 'Empty word list',                   '2001\n0..0\n1000\n0..0', [],                    'Error');
  assert(state, 'Word list with non-string element', '2001\n0..0\n1000\n0..0', ['casa', 123, 'ciao', 'anta'],  'Error');
  assert(state, 'Word list with empty string element','2001\n0..0\n1000\n0..0', ['casa', '', 'ciao', 'anta'],   'Error');

  // ── Summary ────────────────────────────────────────────────────────
  const total  = state.passed + state.failed;
  const allOk  = state.failed === 0;
  const colour = allOk ? '\x1b[32m' : '\x1b[31m';

  console.log('\n\x1b[36m════════════════════════════════════════\x1b[0m');
  console.log(`${colour}  Results: ${state.passed} passed, ${state.failed} failed, ${total} total\x1b[0m`);
  console.log('\x1b[36m════════════════════════════════════════\x1b[0m');

  if (state.failures.length > 0) {
    console.log('\n\x1b[31mFailed tests:\x1b[0m');
    for (const f of state.failures) {
      console.log(`  • ${f.name}`);
    }
  }

  process.exit(allOk ? 0 : 1);
};

// ═══════════════════════════════════════════════════════════════════════
//  ENTRY POINT
// ═══════════════════════════════════════════════════════════════════════

const printHelp = () => {
  console.log(`
\x1b[32m[ crosswordSolver — Unified CLI Runner ]\x1b[0m

\x1b[33mUsage:\x1b[0m
  node main.js \x1b[36m<test_number>\x1b[0m   Run a specific audit case (1–12) with visible input/output
  node main.js \x1b[36mall\x1b[0m             Run all 12 audit cases sequentially with visible output
  node main.js \x1b[36mtest\x1b[0m            Run the full test suite (17 assertions, pass/fail report)

\x1b[33mExamples:\x1b[0m
  node main.js 1
  node main.js 7
  node main.js all
  node main.js test
`);
};

const main = () => {
  const arg = process.argv[2];

  if (!arg) {
    printHelp();
    return;
  }

  if (arg.toLowerCase() === 'test') {
    runTestSuite();
    return;
  }

  if (arg.toLowerCase() === 'all') {
    for (const c of auditCases) runAuditCase(c.id);
    return;
  }

  const num = Number.parseInt(arg, 10);
  if (Number.isNaN(num) || num < 1 || num > 12) {
    console.error('\x1b[31m❌ Invalid argument. Provide a number (1–12), "all", or "test".\x1b[0m');
    process.exit(1);
  }

  runAuditCase(num);
};

main();
