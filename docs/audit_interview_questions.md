# Crossword Solver - Auditor Interview Guide

This document contains a comprehensive set of questions and detailed answers designed for a 45-minute verbal audit interview. It focuses on assessing the candidate's understanding of their `crosswordSolver.js` solution, their architectural choices, and their grasp of the JavaScript language.

The questions are organized by topic to map closely to the project's logic and the provided `audit.md` test cases.

---

## Part 1: Algorithmic Approach & Architecture (15 minutes)

### 1. The Core Strategy
**Question:**
> "Can you explain the overall algorithm you used to solve the crossword puzzle? What were the main phases of the pipeline?"

**Expected Answer:**
The solution operates as a pipeline of discrete steps housed within `crosswordSolver.js`:
1. **Validation (Lines 11-49)**: Rigorous checks on inputs to catch failure states early, returning 'Error' natively.
2. **Grid Parsing (Lines 32-50)**: Converting the string block into a 2D array (`grid`) using `split` and mapped arrays.
3. **Slot Identification (Line 53)**: Using `collectSlots` to find every valid coordinate sequence (horizontal and vertical runs of non-'.' cells with length >= 2).
4. **Constraint Graphing (Line 67)**: Calling `buildIntersections` to build an overlap map showing which slots cross paths.
5. **Backtracking/DFS (Line 70)**: Using the `solve` function (defined at line 231) which contains a recursive `backtrack(idx)` routine to try words from the input set, mutating the `grid` in-place and reverting it using `origRows` if it fails.

### 2. Ensuring Uniqueness
**Question:**
> "The `audit.md` files show a test case ('Test multiple solutions') where providing valid solutions mathematically shouldn't print a grid if there's more than one. How does your algorithm guarantee there is exactly *one* unique solution?"

**Expected Answer:**
Inside the `solve` function (line 231), the recursive `backtrack` function uses a closure variable `state.solutionCount` (line 234). When it constructs a complete grid (at `idx === slots.length`), it increments `solutionCount`. If `solutionCount === 1` (line 241), it saves a deep clone of the grid to `state.solvedGrid`. However, it doesn't immediately stop; it continues searching. If it ever hits `state.solutionCount > 1` (lines 237, 278), it aggressively returns early, terminating the search. Ultimately, `solve` returns `state.solvedGrid` only if the count is exactly 1 (line 284), otherwise returning `null`, triggering the 'Error' output in the main function (line 72).

### 3. Pre-calculating Intersections
**Question:**
> "In your helper function `buildIntersections` (line 185), you analyze overlapping slots before the backtracking search begins. Why compute this beforehand instead of dynamically checking overlaps when placing a word?"

**Expected Answer:**
Computing intersections upfront is a crucial optimization. Dynamically checking constraints requires repeatedly scanning the 2D grid dimensions at every step of the backtracking tree. By tracking crossing slots via the `cellMap` (lines 187-196) and converting them into a fast-lookup constraints array `intersections` (lines 198-212), each backtracking step only needs a minimal check. During placement in `solve` (lines 254-257), it can simply use `intersections[idx].every(...)` to safely evaluate if a character conflicts with an already placed word, turning an expensive grid scan into an O(1) indexed check.

---

## Part 2: JavaScript Specifics & Language Quirks (15 minutes)

### 4. Arrays vs Objects (Type inference)
**Question:**
> "In your validation step on line 13, you use `typeof puzzle !== 'string'` but you specifically use `!Array.isArray(words)`. Why don't you simply use `typeof words !== 'object'`?"

**Expected Answer:**
In JavaScript, arrays are technically objects under the hood, so `typeof []` evaluates to `'object'`. However, `null` and plain JSON dictionaries also evaluate to `'object'`. Therefore, `typeof` is too broad to confirm if something is strictly an array. ES5 introduced the `Array.isArray()` native method specifically to solve this ambiguity, safely ensuring the `words` argument is a true array of values.

### 5. Efficient Uniqueness Checks
**Question:**
> "You wrote the line `if (new Set(words).size !== words.length)` on line 21 to validate the input array. Can you detail exactly how this works under the hood and why you chose it?"

**Expected Answer:**
A JavaScript `Set` is a native iterable matching unique values. Passing the `words` array into the `Set` constructor immediately strips out duplicate strings. If the resulting Set's size is smaller than the original array's length, duplicates existed. It was chosen because it has a high-performance average time complexity of O(N). This makes it the most idiomatic modern JS approach compared to loops or `.filter` combinations for spotting duplicates.

### 6. Value Equality vs Object Identity
**Question:**
> "When hashing grid coordinates in `validateNumberedCells` (line 152) and `buildIntersections` (line 192), you use template literals for keys: \`const key = \`\${r},\${c}\`\`. What would happen if you used an array `[r, c]` as a key in a standard Javascript object or a `Map`?"

**Expected Answer:**
In standard JavaScript objects, keys are always strictly stringified, so an array `[0, 5]` implicitly serializes into `'0,5'`. However, in a newer `Map`, using the array `[r,c]` uses strict reference identity to match keys. Because `[1,2] === [1,2]` is `false` (they point to distinct memory addresses), using arrays as keys would fail to match overlapping coordinates. By forcing the coordinates to primitive string literals (like `"1,2"`), it achieves bulletproof value-based hashing.

### 7. Mutable Arrays in DFS
**Question:**
> "During your recursive `backtrack` function, you mutate the original 2D `grid` inplace when placing a word (line 265: `grid[r][c] = word[p]`), and manually undo it using `origRows` (line 275: `grid[r][c] = origRows[r][c]`). Did you consider deep-cloning the grid per function call instead?"

**Expected Answer:**
Yes, creating a deep clone per recursion (e.g., using map and spread operators) is safer for immutable logic. However, in dense recursive searches like backtracking crosswords, spawning thousands of isolated grids thrashes memory allocators and incurs devastating garbage collection pauses. Mutating in-place is chosen to achieve peak raw performance. The only time code properly deep-clones the array is upon confirming the completed unique solution on line 242 (`state.solvedGrid = grid.map((row) => [...row])`).

---

## Part 3: Interpreting the Instructions & Edge Cases (15 minutes)

### 8. Handling "Ghost" Solutions
**Question:**
> "According to the audit checks, the numbers on board represent exactly how many words *start* at that exact cell. How do you handle cases where algorithmically the words fit perfectly, but don't align with these provided digits?"

**Expected Answer:**
This is handled entirely before the backtracking begins, using the `validateNumberedCells` helper (called on line 56, defined on line 148). This function iterates over all valid geometrical slots found (lines 151-154 counts how many slots start at each coordinate). It then cross-references this map against every numeric string character provided in the original `grid` (lines 159-163). If a digit '2' is found on the board but the geometry only supports 1 valid starting slot there, it instantly fails and ensures the main function gracefully logs 'Error'.

### 9. String Iterability
**Question:**
> "How did you convert the puzzle string into a workable 2D grid structure? Which built-in JavaScript methods facilitated this around lines 32 and 50?"

**Expected Answer:**
First, `puzzle.split('\n')` on line 32 divides the raw newline-delimited string into an array of strictly horizontal string rows. Since individual strings are difficult to safely mutate per-character in JS, line 50 maps over the rows: `rows.map((row) => row.split(''))`. This successfully unrolls it into a `[][]` 2D array composed of mutable characters, allowing the algorithm to trivially alter `grid[Y][X]` isolated characters during the DFS.

### 10. Bonus: Closure Environment Scope
**Question:**
> "Your `solve` (line 231) and inner `backtrack` (line 236) functions rely heavily on closure inheritance. Variables like `assignment` (line 232) and `usedWords` (line 233) exist outside `backtrack`. How does the garbage collector handle this memory compared to global variables?"

**Expected Answer:**
By defining context variables like `usedWords` Set and the `assignment` tracking array inside the `solve` block but outside the recursion, they serve as shielded global state for the traversal but remain entirely scoped within the main execution. As soon as `crosswordSolver` returns, all internal references generated by `solve` lose scope. The JavaScript garbage collector gracefully unloads the recursive sets, closures, and variable allocations immediately, avoiding memory leaks that explicit script-level global variables would cause.
