function crosswordSolver(puzzle, words) {
  // --- Input validation ---
  if (typeof puzzle !== "string" || !Array.isArray(words)) {
    console.log("Error");
    return;
  }
  if (puzzle === "") {
    console.log("Error");
    return;
  }
  // Words must all be strings and no duplicates
  for (const w of words) {
    if (typeof w !== "string") {
      console.log("Error");
      return;
    }
  }
  if (new Set(words).size !== words.length) {
    console.log("Error");
    return;
  }

  const rows = puzzle.split("\n");
  const grid = rows.map((r) => r.split(""));
  const numRows = grid.length;
  const numCols = grid[0].length;

  // Validate grid characters and consistent row lengths
  for (const row of grid) {
    if (row.length !== numCols) {
      console.log("Error");
      return;
    }
    for (const ch of row) {
      if (!/^[0-9.]$/.test(ch)) {
        console.log("Error");
        return;
      }
    }
  }

  // --- Find all slots (runs of cells that need filling) ---
  // A slot is defined by: direction, start (r,c), length
  const slots = [];

  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      const ch = grid[r][c];
      if (ch === ".") continue;

      // Check horizontal slot starting here
      const leftBlocked = c === 0 || grid[r][c - 1] === ".";
      const rightOpen = c + 1 < numCols && grid[r][c + 1] !== ".";
      if (leftBlocked && rightOpen) {
        let len = 0;
        let currentCol = c;
        while (currentCol < numCols && grid[r][currentCol] !== ".") {
          len++;
          currentCol++;
        }
        if (len >= 2) {
          slots.push({ dir: "H", r, c, len, cells: getCells("H", r, c, len) });
        }
      }

      // Check vertical slot starting here
      const topBlocked = r === 0 || grid[r - 1][c] === ".";
      const bottomOpen = r + 1 < numRows && grid[r + 1][c] !== ".";
      if (topBlocked && bottomOpen) {
        let len = 0;
        let currentRow = r;
        while (currentRow < numRows && grid[currentRow][c] !== ".") {
          len++;
          currentRow++;
        }
        if (len >= 2) {
          slots.push({ dir: "V", r, c, len, cells: getCells("V", r, c, len) });
        }
      }
    }
  }

  function getCells(dir, r, c, len) {
    const cells = [];
    for (let i = 0; i < len; i++) {
      cells.push(dir === "H" ? [r, c + i] : [r + i, c]);
    }
    return cells;
  }

  // Validate: total starting numbers in puzzle must equal number of words
  // A cell with value N means N words start there (1 or 2)
  let totalStarts = 0;
  for (const row of grid) {
    for (const ch of row) {
      if (ch >= "1" && ch <= "9") {
        const n = parseInt(ch);
        if (n > 2) {
          console.log("Error");
          return;
        }
        totalStarts += n;
      }
    }
  }
  if (totalStarts !== words.length) {
    console.log("Error");
    return;
  }
  if (slots.length !== words.length) {
    console.log("Error");
    return;
  }

  // --- Backtracking solver ---
  // filled grid (copy with actual letters)
  const filled = grid.map((row) => [...row]);

  // Replace digits with placeholder (they are fillable cells)
  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      if (filled[r][c] !== ".") filled[r][c] = null; // null = empty fillable
    }
  }

  const usedWords = new Array(words.length).fill(false);
  let solutionCount = 0;
  let finalGrid = null;

  function canPlace(slot, word) {
    if (slot.len !== word.length) return false;
    for (let i = 0; i < slot.len; i++) {
      const [r, c] = slot.cells[i];
      const cur = filled[r][c];
      if (cur !== null && cur !== word[i]) return false;
    }
    return true;
  }

  function place(slot, word) {
    for (let i = 0; i < slot.len; i++) {
      const [r, c] = slot.cells[i];
      filled[r][c] = word[i];
    }
  }

  function unplace(slot, prev) {
    for (let i = 0; i < slot.len; i++) {
      const [r, c] = slot.cells[i];
      filled[r][c] = prev[i];
    }
  }

  function solve(slotIndex) {
    if (solutionCount > 1) return; // prune early
    if (slotIndex === slots.length) {
      solutionCount++;
      if (solutionCount === 1) {
        finalGrid = filled.map((row) => [...row]);
      }
      return;
    }

    const slot = slots[slotIndex];
    for (let wordIndex = 0; wordIndex < words.length; wordIndex++) {
      if (usedWords[wordIndex]) continue;
      const word = words[wordIndex];
      if (!canPlace(slot, word)) continue;

      // Save previous state of cells
      const prev = slot.cells.map(([r, c]) => filled[r][c]);
      place(slot, word);
      usedWords[wordIndex] = true;

      solve(slotIndex + 1);

      usedWords[wordIndex] = false;
      unplace(slot, prev);

      if (solutionCount > 1) return;
    }
  }

  solve(0);

  if (solutionCount !== 1) {
    console.log("Error");
    return;
  }

  // Build output string
  const output = finalGrid.map((row) => row.join("")).join("\n");
  console.log(output);
}

// export default crosswordSolver;
