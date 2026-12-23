/** Tetris stacks at three heights, built by dropping real pieces. */

export const BOARD = { columns: 10, rows: 20 };

/** The heights of the three boards on the page: one for each state. */
export const HEIGHTS = [8, 13, 18];

type Cell = [column: number, row: number];

export interface Piece {
  /** Which of the seven shapes this is. */
  kind: number;
  /** Row 0 is the bottom of the board. */
  cells: Cell[];
}

const SHAPES: Cell[][] = [
  [[0, 0], [1, 0], [2, 0], [3, 0]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 1]],
  [[0, 0], [1, 0], [1, 1], [2, 1]],
  [[1, 0], [2, 0], [0, 1], [1, 1]],
];

export type State = "Normal" | "Worry" | "Panic";

/**
 * How many rows the stack can fill before each warning. From TetrisGame.java, which compares half and
 * three quarters of the board with the top block's row number. That number counts from zero, hence the extra row.
 */
export const LIMITS = { worry: BOARD.rows * 0.5 + 1, panic: BOARD.rows * 0.75 + 1 };

export const stateFor = (height: number): State =>
  height > LIMITS.panic ? "Panic" : height > LIMITS.worry ? "Worry" : "Normal";

export const heightOf = (pieces: Piece[]) => Math.max(0, ...pieces.flatMap(({ cells }) => cells.map(([, row]) => row + 1)));

function turn(shape: Cell[], times: number): Cell[] {
  let cells = shape;
  for (let i = 0; i < times; i++) {
    const turned = cells.map(([column, row]): Cell => [row, -column]);
    const [left, bottom] = [Math.min(...turned.map(([c]) => c)), Math.min(...turned.map(([, r]) => r))];
    cells = turned.map(([column, row]) => [column - left, row - bottom]);
  }
  return cells;
}

/** Drops pieces where they fit best until the stack is exactly `target` rows high. */
export function buildStack(target: number): Piece[] {
  const filled = new Set<string>();
  const pieces: Piece[] = [];
  const isFree = ([column, row]: Cell) => row >= 0 && !filled.has(`${column},${row}`);
  let seed = 7;
  while (heightOf(pieces) < target) {
    seed = (seed * 16807) % 2147483647;
    const kind = seed % SHAPES.length;
    let best: { cells: Cell[]; cost: number } | undefined;
    for (let turns = 0; turns < 4; turns++) {
      const shape = turn(SHAPES[kind]!, turns);
      // The last column stays open, so no row is ever completed.
      for (let left = 0; left + Math.max(...shape.map(([c]) => c)) < BOARD.columns - 1; left++) {
        let cells = shape.map(([c, r]): Cell => [c + left, r + BOARD.rows + 4]);
        for (let lower = cells; lower.every(isFree); lower = lower.map(([c, r]) => [c, r - 1])) cells = lower;
        const top = Math.max(...cells.map(([, r]) => r + 1));
        const gaps = cells.filter(([c, r]) => r > 0 && isFree([c, r - 1]) && !cells.some(([oc, or]) => oc === c && or === r - 1)).length;
        const cost = top * 2 + gaps * 3 + left * 0.01;
        if (top <= target && (!best || cost < best.cost)) best = { cells, cost };
      }
    }
    if (!best) continue; // This shape would go past the target, so try the next one.
    best.cells.forEach(([c, r]) => filled.add(`${c},${r}`));
    pieces.push({ kind, cells: best.cells });
  }
  return pieces;
}
