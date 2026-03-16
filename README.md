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
- The word list is empty or contains non-string / empty elements
- The word list contains duplicate words
- The numbered cells don't match the actual slot structure
- There is **no solution** or **multiple solutions** (non-unique)

---

## How to Run

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later — ES Module support required)

---

### `main.js` — Unified CLI Runner

`main.js` is the single entry point for both interactive audit testing and automated suite testing. It replaces the old `crosswordSolver.test.js`.

#### 1. Run a specific audit case (1–12)

Show full visible input and live output for a single case from `audit.md`:

```bash
node main.js 1
```

#### 2. Run all 12 audit cases sequentially

```bash
node main.js all
```

#### 3. Run the full automated test suite (17 assertions)

Run all cases (audit + edge cases) with pass/fail reporting and exit code:

```bash
node main.js test
```

Or via npm:

```bash
npm test
```

---

### Audit Case Reference (1–12)

| # | Category | Description |
|---|----------|-------------|
| 1 | ✅ Valid | Basic 4×4 puzzle |
| 2 | ✅ Valid | Large 13×15 beach-themed puzzle |
| 3 | ✅ Valid | 11×11 food-themed puzzle |
| 4 | ✅ Valid | Beach puzzle with reversed word order |
| 5 | ❌ Error | Mismatched numbered cells |
| 6 | ❌ Error | Starting word count higher than 2 |
| 7 | ❌ Error | Duplicate words in word list |
| 8 | ❌ Error | Empty puzzle string |
| 9 | ❌ Error | Puzzle is wrong type (number) |
| 10 | ❌ Error | Words is wrong type (number) |
| 11 | ❌ Error | Multiple solutions (non-unique) |
| 12 | ❌ Error | No solution exists |

### Full Test Suite Coverage (`node main.js test`)

Runs **17 assertions** across three sections:

| # | Category | Description |
|---|----------|-------------|
| 1–4 | ✅ Valid | All four audit valid-output cases |
| 5–12 | ❌ Error | All eight audit error cases |
| 13 | 🔬 Edge | Null puzzle |
| 14 | 🔬 Edge | Undefined puzzle |
| 15 | 🔬 Edge | Empty word list |
| 16 | 🔬 Edge | Word list with non-string element |
| 17 | 🔬 Edge | Word list with empty string element |

---

## Algorithm

The solver uses a **constraint-based backtracking** approach:

1. **Parse & Validate** — Splits the puzzle into a 2D grid and validates all inputs
2. **Slot Detection** — Finds all horizontal and vertical word slots (contiguous non-`.` cells of length ≥ 2)
3. **Numbered Cell Validation** — Verifies each digit matches the number of slots starting at that cell
4. **Intersection Graph** — Maps which slots share cells (and at which character positions)
5. **Backtracking Search** — Tries assigning words to slots, checking intersection constraints, and backtracks on conflict
6. **Uniqueness Check** — Counts all valid solutions; only prints the result if exactly one exists

---

## Project Structure

```
crossword/
├── crosswordSolver.js               # Core solver function (ES Module export)
├── main.js                          # Unified CLI: audit runner + test suite
├── audit.md                         # Official project audit test cases
├── crosswordSolver_explanation.md   # Detailed Go-to-JS onboarding & architecture guide
├── package.json                     # Project config (type: module, npm test → main.js test)
├── AGENTS.md                        # Development guidelines (Modern JS 2026)
└── README.md                        # This file
```

---

## Further Reading

- [`crosswordSolver_explanation.md`](./crosswordSolver_explanation.md) — Detailed block-by-block explanation of the algorithm and JavaScript language features, written for developers coming from Go.
- [`audit.md`](./audit.md) — Full official audit specification with expected outputs for each case.
