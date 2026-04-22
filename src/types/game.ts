export type PlayerId = 'p1' | 'p2';
export type GameMode = 'local' | 'ai' | 'online';
export type GameStatus = 'idle' | 'playing' | 'finished';

export interface PointNode {
  id: number;
  x: number;
  y: number;
}

export interface Edge {
  id: string;
  a: number;
  b: number;
  owner: PlayerId;
}

export interface Triangle {
  id: string;
  a: number;
  b: number;
  c: number;
  owner: PlayerId;
}

export interface PlayerState {
  id: PlayerId;
  score: number;
  remainingTotalMs: number;
}

export interface GameState {
  points: PointNode[];
  edges: Edge[];
  triangles: Triangle[];
  currentPlayer: PlayerId;
  selectedPointId: number | null;
  diceValue: number | null;
  movesLeft: number;
  turnCreatedTriangles: number;
  turnTimeLeftMs: number;
  players: Record<PlayerId, PlayerState>;
  mode: GameMode;
  status: GameStatus;
  winner: PlayerId | 'draw' | null;
}

export interface OnlineMatchDoc {
  seed: number;
  status: 'waiting' | 'playing' | 'finished';
  p1Uid: string | null;
  p2Uid: string | null;
  state: GameState;
  version: number;
  createdAt: number;
  updatedAt: number;
}