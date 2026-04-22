import { BOARD_HEIGHT, BOARD_WIDTH } from '../constants';
import { PointNode } from '../../types/game';

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateBoard(seed = 42): PointNode[] {
  const rand = mulberry32(seed);
  const cols = 10;
  const rows = 10;
  const padding = 24;

  const cellW = (BOARD_WIDTH - padding * 2) / (cols - 1);
  const cellH = (BOARD_HEIGHT - padding * 2) / (rows - 1);

  const points: PointNode[] = [];
  let id = 0;
   for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitterX = (rand() - 0.5) * 12;
      const jitterY = (rand() - 0.5) * 12;

      points.push({
        id: id++,
        x: padding + c * cellW + jitterX,
        y: padding + r * cellH + jitterY,
      });
    }
  }

  return points;
}