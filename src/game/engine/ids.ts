export function normalizeEdgeId(a: number, b: number) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function normalizeTriangleId(a: number, b: number, c: number) {
  return [a, b, c].sort((x, y) => x - y).join('-');
}