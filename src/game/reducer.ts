import { generateBoard } from './engine/board';
import { TOTAL_PLAYER_MS, TURN_MS } from './constants';
import {
  detectNewTrianglesFromEdge,
  edgeExists,
  isValidEdge,
} from './engine/triangles';
import { normalizeEdgeId } from './engine/ids';
import { Edge, GameMode, GameState, PlayerId, Triangle } from '../types/game';

type InitPayload = {
  mode: GameMode;
  seed?: number;
};

type HydratePayload = GameState;

export type GameAction =
  | { type: 'INIT'; payload: InitPayload }
  | { type: 'ROLL_DICE'; payload: { value: number } }
  | { type: 'SELECT_POINT'; payload: { pointId: number | null } }
  | { type: 'CONNECT_POINTS'; payload: { a: number; b: number } }
  | { type: 'END_TURN' }
  | { type: 'TICK'; payload: { deltaMs: number } }
  | { type: 'HYDRATE_REMOTE'; payload: HydratePayload }
  | { type: 'FORCE_FINISH' };

export function createInitialState(mode: GameMode, seed = 42): GameState {
  return {
    points: generateBoard(seed),
    edges: [],
    triangles: [],
    currentPlayer: 'p1',
    selectedPointId: null,
    diceValue: null,
    movesLeft: 0,
    turnCreatedTriangles: 0,
    turnTimeLeftMs: TURN_MS,
    players: {
      p1: {
        id: 'p1',
        score: 0,
        remainingTotalMs: TOTAL_PLAYER_MS,
      },
      p2: {
        id: 'p2',
        score: 0,
        remainingTotalMs: TOTAL_PLAYER_MS,
      },
    },
    mode,
    status: 'playing',
    winner: null,
  };
}

function computeWinner(players: GameState['players']): PlayerId | 'draw' {
  if (players.p1.score > players.p2.score) return 'p1';
  if (players.p2.score > players.p1.score) return 'p2';
  return 'draw';
}

function endTurn(state: GameState): GameState {
  if (state.status === 'finished') return state;

  if (
    state.players.p1.remainingTotalMs <= 0 ||
    state.players.p2.remainingTotalMs <= 0
  ) {
    return {
      ...state,
      selectedPointId: null,
      movesLeft: 0,
      diceValue: null,
      status: 'finished',
      winner: computeWinner(state.players),
    };
  }

  return {
    ...state,
    currentPlayer: state.currentPlayer === 'p1' ? 'p2' : 'p1',
    selectedPointId: null,
    diceValue: null,
    movesLeft: 0,
    turnCreatedTriangles: 0,
    turnTimeLeftMs: TURN_MS,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'INIT':
      return createInitialState(action.payload.mode, action.payload.seed ?? 42);

    case 'HYDRATE_REMOTE':
      return action.payload;

    case 'ROLL_DICE': {
      if (state.status !== 'playing') return state;
      if (state.movesLeft > 0) return state;

      return {
        ...state,
        diceValue: action.payload.value,
        movesLeft: action.payload.value,
        selectedPointId: null,
      };
    }

    case 'SELECT_POINT': {
      if (state.status !== 'playing') return state;
      if (state.movesLeft <= 0) return state;

      return {
        ...state,
        selectedPointId: action.payload.pointId,
      };
    }

    case 'CONNECT_POINTS': {
      const { a, b } = action.payload;

      if (state.status !== 'playing') return state;
      if (state.movesLeft <= 0) return state;
      if (!isValidEdge(a, b)) return state;

      if (edgeExists(state.edges, a, b)) {
        return {
          ...state,
          selectedPointId: null,
        };
      }

      const newEdge: Edge = {
        id: normalizeEdgeId(a, b),
        a,
        b,
        owner: state.currentPlayer,
      };

      const nextEdges = [...state.edges, newEdge];

      const foundTriangles: Triangle[] = detectNewTrianglesFromEdge({
        a,
        b,
        points: state.points,
        edges: nextEdges,
        owner: state.currentPlayer,
        knownTriangles: state.triangles,
      });

      const triangleCount = foundTriangles.length;
      const bonus = Math.max(0, triangleCount - 1);
      const earned = triangleCount + bonus;
      const nextMovesLeft = state.movesLeft - 1;

      const nextState: GameState = {
        ...state,
        edges: nextEdges,
        triangles: [...state.triangles, ...foundTriangles],
        selectedPointId: null,
        movesLeft: nextMovesLeft,
        turnCreatedTriangles: state.turnCreatedTriangles + triangleCount,
        players: {
          ...state.players,
          [state.currentPlayer]: {
            ...state.players[state.currentPlayer],
            score: state.players[state.currentPlayer].score + earned,
          },
        },
      };

      if (nextMovesLeft <= 0) {
        return endTurn(nextState);
      }

      return nextState;
    }

    case 'TICK': {
      if (state.status !== 'playing') return state;

      const current = state.players[state.currentPlayer];
      const nextTurnMs = Math.max(0, state.turnTimeLeftMs - action.payload.deltaMs);
      const nextTotalMs = Math.max(0, current.remainingTotalMs - action.payload.deltaMs);

      const nextState: GameState = {
        ...state,
        turnTimeLeftMs: nextTurnMs,
        players: {
          ...state.players,
          [state.currentPlayer]: {
            ...current,
            remainingTotalMs: nextTotalMs,
          },
        },
      };

      if (nextTotalMs <= 0) {
        return {
          ...nextState,
          status: 'finished',
          winner: computeWinner(nextState.players),
          movesLeft: 0,
          diceValue: null,
          selectedPointId: null,
        };
      }

      if (nextTurnMs <= 0) {
        return endTurn(nextState);
      }

      return nextState;
    }

    case 'END_TURN':
      return endTurn(state);

    case 'FORCE_FINISH':
      return {
        ...state,
        status: 'finished',
        winner: computeWinner(state.players),
      };

    default:
      return state;
  }
}