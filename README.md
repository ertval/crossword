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

Every display mode shows words first, then the numbered puzzle and solved grid **side by side**, with dimensions and a **⏱ elapsed time** below.

#### Run a specific audit case

```bash
node main.js audit 1          # display audit case 1
node main.js audit all        # display all 12 audit cases
node main.js 3                # shorthand: same as 'audit 3'
node main.js all              # shorthand: same as 'audit all'
```

#### Run a specific edge case

```bash
node main.js edge 6           # display edge case 6 (hard 4×4 puzzle)
node main.js edge 7           # display edge case 7 (hard 5×5 puzzle)
node main.js edge all         # display all 7 edge cases
```

#### Run the full automated test suite (19 assertions)

```bash
node main.js test
# or
npm test
```

#### Solve from a file

`file` auto-detects the JSON format:

```bash
node main.js file sample.json              # single-puzzle format
node main.js file edge.test.json           # run all cases in array
node main.js file edge.test.json 7         # run case 7 from array
node main.js file audit.test.json all      # run all audit cases
node main.js file my-puzzles.json 3        # run case 3 from any file
```

**Single-puzzle format:**
```json
{ "puzzle": "2001\n0..0\n1000\n0..0", "words": ["casa", "alan", "ciao", "anta"] }
```

**Test-array format** (used by `audit.test.json` and `edge.test.json`):
```json
[{ "id": 1, "name": "My test", "puzzle": "...", "words": [...], "expected": "..." }]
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

All test data is loaded from the two JSON files. Sections are dynamically counted at runtime.

| # | File | Category | Description |
|---|------|----------|-------------|
| 1–4 | `audit.test.json` | ✅ Valid | All four audit valid-output cases |
| 5–12 | `audit.test.json` | ❌ Error | All eight audit error cases |
| 13 | `edge.test.json` | 🔬 Edge | Null puzzle |
| 14 | `edge.test.json` | 🔬 Edge | Null (simulates undefined) |
| 15 | `edge.test.json` | 🔬 Edge | Empty word list |
| 16 | `edge.test.json` | 🔬 Edge | Word list with non-string element |
| 17 | `edge.test.json` | 🔬 Edge | Word list with empty string element |
| 18 | `edge.test.json` | 💪 Hard | Hard 4×4 — anagram-like words (high backtracking) |
| 19 | `edge.test.json` | 💪 Hard | Hard 5×5 — 5 intersecting words (deep backtracking) |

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
├── main.js                          # Unified CLI: audit/edge/file subcommands + test suite
├── audit.test.json                  # 12 audit.md cases with expected outputs
├── edge.test.json                   # 7 edge + hard cases with expected outputs
├── sample.json                      # Single-puzzle example for `node main.js file sample.json`
├── audit.md                         # Official project audit specification
├── crosswordSolver_explanation.md   # Detailed Go-to-JS onboarding & architecture guide
├── package.json                     # Project config (type: module, npm test → main.js test)
├── AGENTS.md                        # Development guidelines (Modern JS 2026)
└── README.md                        # This file
```

---

## Further Reading

- [`crosswordSolver_explanation.md`](./crosswordSolver_explanation.md) — Detailed block-by-block explanation of the algorithm and JavaScript language features, written for developers coming from Go.
- [`audit.md`](./audit.md) — Full official audit specification with expected outputs for each case.
