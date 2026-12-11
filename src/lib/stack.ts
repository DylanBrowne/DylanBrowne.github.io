/** State for the small Tetris sketch: a stack height and a detector that watches it. */
export const BOARD_ROWS = 12;
export const BOARD_COLUMNS = 8;
/** An example value for the illustration. */
export const DANGER_HEIGHT = 8;

export function addRow(height: number): number {
  return Math.min(BOARD_ROWS, height + 1);
}

export function isDanger(height: number): boolean {
  return height >= DANGER_HEIGHT;
}

/** Which cells of a stacked row are filled. Each row leaves one gap so it does not clear. */
export function rowCells(rowFromBottom: number): boolean[] {
  const gap = (rowFromBottom * 3 + 2) % BOARD_COLUMNS;
  return Array.from({ length: BOARD_COLUMNS }, (_, column) => column !== gap);
}
