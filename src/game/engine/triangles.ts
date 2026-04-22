import { Edge, PointNode, Triangle, PlayerId } from '../../types/game';
import { normalizeEdgeId, normalizeTriangleId } from './ids';

export function isValidEdge(a: number, b: number) {
  return a !== b;
}

export function edgeExists(edges: Edge[], a: number, b: number) {
  const id = normalizeEdgeId(a, b);
  return edges.some((edge) => edge.id === id);
}

export function buildNeighborMap(edges: Edge[]) {
  const neighbors = new Map<number, Set<number>>();

  for (const edge of edges) {
    if (!neighbors.has(edge.a)) neighbors.set(edge.a, new Set());
    if (!neighbors.has(edge.b)) neighbors.set(edge.b, new Set());

    neighbors.get(edge.a)!.add(edge.b);
    neighbors.get(edge.b)!.add(edge.a);
  }
   return neighbors;
}

export function triangleArea(p1: PointNode, p2: PointNode, p3: PointNode) {
  return Math.abs(
    (p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y)) / 2,
  );
}

export function detectNewTrianglesFromEdge(params: {
  a: number;
  b: number;
  points: PointNode[];
  edges: Edge[];
  owner: PlayerId;
  knownTriangles: Triangle[];
}) {
  const { a, b, points, edges, owner, knownTriangles } = params;

  const neighbors = buildNeighborMap(edges);
  const setA = neighbors.get(a) ?? new Set<number>();
  const setB = neighbors.get(b) ?? new Set<number>();
  const knownIds = new Set(knownTriangles.map((item) => item.id));
  const newTriangles: Triangle[] = [];

  for (const c of setA) {
    if (!setB.has(c)) continue;

    const triId = normalizeTriangleId(a, b, c);
    if (knownIds.has(triId)) continue;

    const area = triangleArea(points[a], points[b], points[c]);
    if (area < 8) continue;

    newTriangles.push({
      id: triId,
      a,
      b,
      c,
      owner,
    });
  }

  return newTriangles;
  }

export function countTrianglesCreatedByEdge(params: {
  a: number;
  b: number;
  points: PointNode[];
  edges: Edge[];
  knownTriangles: Triangle[];
}) {
  const fakeOwner: PlayerId = 'p1';
  return detectNewTrianglesFromEdge({
    ...params,
    owner: fakeOwner,
  }).length;
}

export function getAllAvailableEdges(pointCount: number, edges: Edge[]) {
  const existing = new Set(edges.map((e) => e.id));
  const result: Array<{ a: number; b: number; id: string }> = [];

  for (let a = 0; a < pointCount; a++) {
    for (let b = a + 1; b < pointCount; b++) {
         const id = normalizeEdgeId(a, b);
      if (!existing.has(id)) {
        result.push({ a, b, id });
      }
    }
  }

  return result;
}