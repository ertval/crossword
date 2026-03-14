import crosswordSolver from './crosswordSolver.js';

// ── Test Helpers ────────────────────────────────────────────────────

let passed = 0;
let failed = 0;
const failures = [];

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
 * Run a single test case.
 *
 * @param {string} name - Human-readable test name.
 * @param {*} puzzle - Puzzle input (may be intentionally wrong type).
 * @param {*} words - Words input (may be intentionally wrong type).
 * @param {string} expected - Expected console output.
 */
const test = (name, puzzle, words, expected) => {
  const output = captureOutput(() => crosswordSolver(puzzle, words));
  if (output === expected) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    failures.push({ name, expected, output });
    console.log(`  ✗ ${name}`);
    console.log(`    Expected: ${JSON.stringify(expected)}`);
    console.log(`    Got:      ${JSON.stringify(output)}`);
  }
};

// ═════════════════════════════════════════════════════════════════════
//  VALID PUZZLES — expect a solved grid
// ═════════════════════════════════════════════════════════════════════
console.log('\n━━━ Valid Puzzles ━━━');

test(
  'Basic 4×4 puzzle (casa/alan/ciao/anta)',
  '2001\n0..0\n1000\n0..0',
  ['casa', 'alan', 'ciao', 'anta'],
  'casa\ni..l\nanta\no..n',
);

test(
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

test(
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

test(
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

// ═════════════════════════════════════════════════════════════════════
//  ERROR CASES — all should print "Error"
// ═════════════════════════════════════════════════════════════════════
console.log('\n━━━ Error Cases ━━━');

test(
  'Mismatch numbered cells (2001 vs 2000 in row 3)',
  '2001\n0..0\n2000\n0..0',
  ['casa', 'alan', 'ciao', 'anta'],
  'Error',
);

test(
  'Starting word count higher than 2 (value = 3)',
  '0001\n0..0\n3000\n0..0',
  ['casa', 'alan', 'ciao', 'anta'],
  'Error',
);

test(
  'Duplicate words in word list',
  '2001\n0..0\n1000\n0..0',
  ['casa', 'casa', 'ciao', 'anta'],
  'Error',
);

test(
  'Empty puzzle string',
  '',
  ['casa', 'alan', 'ciao', 'anta'],
  'Error',
);

test(
  'Puzzle is a number (wrong type)',
  123,
  ['casa', 'alan', 'ciao', 'anta'],
  'Error',
);

test(
  'Words is a number (wrong type)',
  '',
  123,
  'Error',
);

test(
  'Multiple solutions (non-unique)',
  '2000\n0...\n0...\n0...',
  ['abba', 'assa'],
  'Error',
);

test(
  'No solution exists',
  '2001\n0..0\n1000\n0..0',
  ['aaab', 'aaac', 'aaad', 'aaae'],
  'Error',
);

// ═════════════════════════════════════════════════════════════════════
//  ADDITIONAL EDGE CASES
// ═════════════════════════════════════════════════════════════════════
console.log('\n━━━ Additional Edge Cases ━━━');

test('Null puzzle', null, ['casa'], 'Error');
test('Undefined puzzle', undefined, ['casa'], 'Error');
test('Empty word list', '2001\n0..0\n1000\n0..0', [], 'Error');
test('Word list with non-string element', '2001\n0..0\n1000\n0..0', ['casa', 123, 'ciao', 'anta'], 'Error');
test('Word list with empty string element', '2001\n0..0\n1000\n0..0', ['casa', '', 'ciao', 'anta'], 'Error');

// ═════════════════════════════════════════════════════════════════════
//  SUMMARY
// ═════════════════════════════════════════════════════════════════════
console.log('\n════════════════════════════════════════');
console.log(`  Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
console.log('════════════════════════════════════════');

if (failures.length > 0) {
  console.log('\nFailed tests:');
  for (const f of failures) {
    console.log(`  • ${f.name}`);
  }
}

process.exit(failed > 0 ? 1 : 0);
