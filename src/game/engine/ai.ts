import { GameState } from '../../types/game';
import { getAllAvailableEdges, countTrianglesCreatedByEdge } from './triangles';

export function chooseBestAiMove(state: GameState) {
  const availableEdges = getAllAvailableEdges(state.points.length, state.edges);

  if (availableEdges.length === 0) {
    return null;
  }

  let best = availableEdges[0];
  let bestScore = -Infinity;

  for (const edge of availableEdges) {
    const createdTriangles = countTrianglesCreatedByEdge({
      a: edge.a,
      b: edge.b,
      points: state.points,
      edges: [
        ...state.edges,
        {
          id: edge.id,
           a: edge.a,
          b: edge.b,
          owner: state.currentPlayer,
        },
      ],
      knownTriangles: state.triangles,
    });

    const degreeScore = state.edges.filter(
      (item) => item.a === edge.a || item.b === edge.a || item.a === edge.b || item.b === edge.b,
    ).length;

    const centerBias =
      Math.abs(state.points[edge.a].x - 180) +
      Math.abs(state.points[edge.a].y - 310) +
      Math.abs(state.points[edge.b].x - 180) +
      Math.abs(state.points[edge.b].y - 310);

    const score = createdTriangles * 100 - centerBias * 0.02 + degreeScore * 2;
    if (score > bestScore) {
      best = edge;
      bestScore = score;
    }
  }

  return best;
}