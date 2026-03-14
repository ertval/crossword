/**
 * Solve a crossword puzzle by placing words into numbered slots.
 *
 * @param {string} puzzle - Newline-delimited grid where digits indicate
 *   how many words start at that cell and '.' marks unfillable cells.
 * @param {string[]} words - Unique words to place into the grid.
 * @returns {void} Prints the solved grid or 'Error' to the console.
 */
const crosswordSolver = (puzzle, words) => {
  // ── Input validation ──────────────────────────────────────────────
  if (
    typeof puzzle !== 'string' ||
    !Array.isArray(words) ||
    puzzle.length === 0 ||
    words.length === 0
  ) {
    console.log('Error');
    return;
  }

  if (new Set(words).size !== words.length) {
    console.log('Error');
    return;
  }

  if (words.some((w) => typeof w !== 'string' || w.length === 0)) {
    console.log('Error');
    return;
  }

  // ── Parse the grid ────────────────────────────────────────────────
  const rows = puzzle.split('\n');
  const height = rows.length;
  const width = rows[0].length;

  for (let r = 0; r < height; r++) {
    if (rows[r].length !== width) {
      console.log('Error');
      return;
    }
    for (let c = 0; c < width; c++) {
      const ch = rows[r][c];
      if (ch !== '.' && (ch < '0' || ch > '9')) {
        console.log('Error');
        return;
      }
    }
  }

  const grid = rows.map((row) => row.split(''));

  // ── Identify word slots ───────────────────────────────────────────
  const slots = collectSlots(grid, height, width);

  // ── Validate numbered cells vs. slot structure ────────────────────
  if (!validateNumberedCells(grid, slots, height, width)) {
    console.log('Error');
    return;
  }

  if (slots.length !== words.length) {
    console.log('Error');
    return;
  }

  // ── Build intersection constraints ────────────────────────────────
  const intersections = buildIntersections(slots);

  // ── Solve via backtracking ────────────────────────────────────────
  const result = solve(grid, rows, slots, intersections, words);

  if (result === null) {
    console.log('Error');
    return;
  }

  console.log(result.map((row) => row.join('')).join('\n'));
};

// ═════════════════════════════════════════════════════════════════════
//  Helper: collect all horizontal and vertical word slots
// ═════════════════════════════════════════════════════════════════════

/**
 * @typedef {{ cells: [number, number][] }} Slot
 */

/**
 * Scan the grid for contiguous horizontal and vertical runs of
 * non-'.' cells with length ≥ 2 (i.e. valid word slots).
 *
 * @param {string[][]} grid - 2D character grid.
 * @param {number} height - Row count.
 * @param {number} width - Column count.
 * @returns {Slot[]} Array of slot descriptors.
 */
const collectSlots = (grid, height, width) => {
  /** @type {Slot[]} */
  const slots = [];

  // Horizontal
  for (let r = 0; r < height; r++) {
    let c = 0;
    while (c < width) {
      if (grid[r][c] === '.') { c++; continue; }
      /** @type {[number, number][]} */
      const cells = [];
      while (c < width && grid[r][c] !== '.') {
        cells.push([r, c]);
        c++;
      }
      if (cells.length >= 2) slots.push({ cells });
    }
  }

  // Vertical
  for (let c = 0; c < width; c++) {
    let r = 0;
    while (r < height) {
      if (grid[r][c] === '.') { r++; continue; }
      /** @type {[number, number][]} */
      const cells = [];
      while (r < height && grid[r][c] !== '.') {
        cells.push([r, c]);
        r++;
      }
      if (cells.length >= 2) slots.push({ cells });
    }
  }

  return slots;
};

// ═════════════════════════════════════════════════════════════════════
//  Helper: validate that numbered cells match slot start counts
// ═════════════════════════════════════════════════════════════════════

/**
 * Verify every digit in the grid equals the number of slots
 * that begin at that cell.
 *
 * @param {string[][]} grid
 * @param {Slot[]} slots
 * @param {number} height
 * @param {number} width
 * @returns {boolean}
 */
const validateNumberedCells = (grid, slots, height, width) => {
  /** @type {Record<string, number>} */
  const startCount = {};
  for (const { cells } of slots) {
    const key = `${cells[0][0]},${cells[0][1]}`;
    startCount[key] = (startCount[key] || 0) + 1;
  }

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const ch = grid[r][c];
      if (ch >= '0' && ch <= '9') {
        const expected = parseInt(ch, 10);
        const actual = startCount[`${r},${c}`] || 0;
        if (expected !== actual) return false;
      }
    }
  }

  return true;
};

// ═════════════════════════════════════════════════════════════════════
//  Helper: build an intersection graph between slots
// ═════════════════════════════════════════════════════════════════════

/**
 * @typedef {{ slotIdx: number, posI: number, posJ: number }} Intersection
 */

/**
 * For each slot, find every other slot it shares a cell with and
 * record the character-position indices of the shared cell.
 *
 * @param {Slot[]} slots
 * @returns {Intersection[][]} `intersections[i]` lists slots crossing slot `i`.
 */
const buildIntersections = (slots) => {
  /** @type {Record<string, { slotIdx: number, posInSlot: number }[]>} */
  const cellMap = {};

  for (let i = 0; i < slots.length; i++) {
    for (let p = 0; p < slots[i].cells.length; p++) {
      const [r, c] = slots[i].cells[p];
      const key = `${r},${c}`;
      if (!cellMap[key]) cellMap[key] = [];
      cellMap[key].push({ slotIdx: i, posInSlot: p });
    }
  }

  /** @type {Intersection[][]} */
  const intersections = slots.map(() => []);

  for (const list of Object.values(cellMap)) {
    for (let a = 0; a < list.length; a++) {
      for (let b = a + 1; b < list.length; b++) {
        const { slotIdx: si, posInSlot: pi } = list[a];
        const { slotIdx: sj, posInSlot: pj } = list[b];
        intersections[si].push({ slotIdx: sj, posI: pi, posJ: pj });
        intersections[sj].push({ slotIdx: si, posI: pj, posJ: pi });
      }
    }
  }

  return intersections;
};

// ═════════════════════════════════════════════════════════════════════
//  Helper: backtracking solver — returns solved grid or null
// ═════════════════════════════════════════════════════════════════════

/**
 * Attempt to fill every slot with exactly one word from `words`.
 * Returns the solved grid snapshot if a **unique** solution exists,
 * otherwise returns `null`.
 *
 * @param {string[][]} grid - Mutable working grid.
 * @param {string[]} origRows - Original row strings for undo.
 * @param {Slot[]} slots
 * @param {Intersection[][]} intersections
 * @param {string[]} words
 * @returns {string[][] | null}
 */
const solve = (grid, origRows, slots, intersections, words) => {
  const assignment = new Array(slots.length).fill(null);
  const usedWords = new Set();
  const state = { solutionCount: 0, solvedGrid: null };

  const backtrack = (idx) => {
    if (state.solutionCount > 1) return;

    if (idx === slots.length) {
      state.solutionCount++;
      if (state.solutionCount === 1) {
        state.solvedGrid = grid.map((row) => [...row]);
      }
      return;
    }

    const { cells } = slots[idx];
    const len = cells.length;

    for (const word of words) {
      if (usedWords.has(word) || word.length !== len) continue;

      // Check intersection constraints against placed words
      const fits = intersections[idx].every(
        ({ slotIdx: sj, posI, posJ }) =>
          assignment[sj] === null || word[posI] === assignment[sj][posJ],
      );
      if (!fits) continue;

      // Place
      assignment[idx] = word;
      usedWords.add(word);
      for (let p = 0; p < len; p++) {
        const [r, c] = cells[p];
        grid[r][c] = word[p];
      }

      backtrack(idx + 1);

      // Undo
      assignment[idx] = null;
      usedWords.delete(word);
      for (let p = 0; p < len; p++) {
        const [r, c] = cells[p];
        grid[r][c] = origRows[r][c];
      }

      if (state.solutionCount > 1) return;
    }
  };

  backtrack(0);

  return state.solutionCount === 1 ? state.solvedGrid : null;
};

export default crosswordSolver;
