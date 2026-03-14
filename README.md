# Crossword Solver

A JavaScript function that solves empty crossword puzzles using a **backtracking algorithm**.

## Overview

The `crosswordSolver` function takes an empty crossword puzzle (as a string) and a list of words, then prints the solved puzzle to the console. If the puzzle cannot be solved uniquely, it prints `Error`.

### Puzzle Format

The empty puzzle string follows these rules:

- Each character is either a **number** (`0`–`9`), a **dot** (`.`), or a **newline** (`\n`)
- A **number** represents how many words start from that specific position (horizontally and/or vertically)
- A **dot** represents a space that does not need to be filled

### Error Conditions

The function prints `Error` when:

- The puzzle or word list is an invalid type (not a string / not an array)
- The puzzle string is empty
- The word list is empty or contains non-string elements
- The word list contains duplicate words
- The numbered cells don't match the actual slot structure
- There is **no solution** or **multiple solutions** (non-unique)

## How to Run

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later — ES Module support required)

### Run with inline test

Create a file (e.g. `main.js`) that imports and calls the solver:

```js
import crosswordSolver from './crosswordSolver.js'

const puzzle = '2001\n0..0\n1000\n0..0'
const words = ['casa', 'alan', 'ciao', 'anta']

crosswordSolver(puzzle, words)
```

Then run:

```bash
node main.js
```

Expected output:

```
casa
i..l
anta
o..n
```

Or simply append the lines to `crosswordSolver.js` itself:

```js
// At the bottom of crosswordSolver.js, temporarily add:
const puzzle = '2001\n0..0\n1000\n0..0'
const words = ['casa', 'alan', 'ciao', 'anta']
crosswordSolver(puzzle, words)
```

```bash
node crosswordSolver.js
```

### Run the test suite

A comprehensive test file is included that covers all audit cases and additional edge cases:

```bash
node crosswordSolver.test.js
```

Or via npm:

```bash
npm test
```

This will run **17 tests** covering:

| #  | Category    | Test Description                             |
|----|-------------|----------------------------------------------|
| 1  | ✅ Valid    | Basic 4×4 puzzle                             |
| 2  | ✅ Valid    | Large 13×15 beach-themed puzzle              |
| 3  | ✅ Valid    | 11×11 food-themed puzzle                     |
| 4  | ✅ Valid    | Beach puzzle with reversed word order        |
| 5  | ❌ Error   | Mismatched numbered cells                    |
| 6  | ❌ Error   | Starting word count higher than 2            |
| 7  | ❌ Error   | Duplicate words in word list                 |
| 8  | ❌ Error   | Empty puzzle string                          |
| 9  | ❌ Error   | Puzzle is wrong type (number)                |
| 10 | ❌ Error   | Words is wrong type (number)                 |
| 11 | ❌ Error   | Multiple solutions (non-unique)              |
| 12 | ❌ Error   | No solution exists                           |
| 13 | ❌ Edge    | Null puzzle                                  |
| 14 | ❌ Edge    | Undefined puzzle                             |
| 15 | ❌ Edge    | Empty word list                              |
| 16 | ❌ Edge    | Word list with non-string element            |
| 17 | ❌ Edge    | Word list with empty string                  |

## Algorithm

The solver uses a **constraint-based backtracking** approach:

1. **Parse & Validate** — Splits the puzzle into a 2D grid and validates all inputs
2. **Slot Detection** — Finds all horizontal and vertical word slots (contiguous non-`.` cells of length ≥ 2)
3. **Numbered Cell Validation** — Verifies each digit matches the number of slots starting at that cell
4. **Intersection Graph** — Maps which slots share cells (and at which character positions)
5. **Backtracking Search** — Tries assigning words to slots, checking intersection constraints, and backtracks on conflict
6. **Uniqueness Check** — Counts all valid solutions; only prints the result if exactly one exists

## Files

```
crossword/
├── crosswordSolver.js        # Main solver function (ES Module)
├── crosswordSolver.test.js   # Comprehensive test suite
├── package.json              # Project config (type: module)
├── AGENTS.md                 # Development guidelines
└── README.md                 # This file
```
