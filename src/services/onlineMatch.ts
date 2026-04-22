import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { ensureAnonymousAuth } from './auth';
import { createInitialState, gameReducer, GameAction } from '../game/reducer';
import { GameState, OnlineMatchDoc, PlayerId } from '../types/game';

type RemoteAction = Extract<
  GameAction,
  { type: 'ROLL_DICE' } | { type: 'CONNECT_POINTS' } | { type: 'END_TURN' }
>;

export type OnlineMatchSnapshot = OnlineMatchDoc & { id: string };

function toRemoteState(state: GameState): GameState {
  return {
    ...state,
    selectedPointId: null,
    mode: 'online',
  };
}

function getPlayerIdFromUid(match: OnlineMatchDoc, uid: string): PlayerId | null {
  if (match.p1Uid === uid) return 'p1';
  if (match.p2Uid === uid) return 'p2';
  return null;
}

export async function createOnlineMatch(matchId: string, seed = 42) {
  const user = await ensureAnonymousAuth();
  const initialState = toRemoteState(createInitialState('online', seed));

  const payload: OnlineMatchDoc = {
    seed,
    status: 'waiting',
    p1Uid: user.uid,
    p2Uid: null,
    state: initialState,
    version: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await setDoc(doc(db, 'matches', matchId), {
    ...payload,
    serverCreatedAt: serverTimestamp(),
    serverUpdatedAt: serverTimestamp(),
  });

  return {
    matchId,
    myPlayerId: 'p1' as const,
  };
}

export async function joinOnlineMatch(matchId: string): Promise<PlayerId> {
  const user = await ensureAnonymousAuth();
  const ref = doc(db, 'matches', matchId);

  const playerId = await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);

    if (!snap.exists()) {
      throw new Error('Match not found');
    }

    const match = snap.data() as OnlineMatchDoc;

    const existingPlayerId = getPlayerIdFromUid(match, user.uid);
    if (existingPlayerId) {
      return existingPlayerId;
    }

    if (match.p2Uid && match.p2Uid !== user.uid) {
      throw new Error('Match is full');
    }

    tx.update(ref, {
      p2Uid: user.uid,
      status: 'playing',
      updatedAt: Date.now(),
      serverUpdatedAt: serverTimestamp(),
      version: (match.version ?? 0) + 1,
    });

    return 'p2' as const;
  });

  return playerId;
}

export function listenOnlineMatch(
  matchId: string,
  onData: (data: OnlineMatchSnapshot | null) => void,
) {
  const ref = doc(db, 'matches', matchId);

  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) {
      onData(null);
      return;
    }

    const data = snap.data() as OnlineMatchDoc;
    onData({
      id: snap.id,
      ...data,
    });
  });
}

async function submitMatchAction(matchId: string, action: RemoteAction) {
  const user = await ensureAnonymousAuth();
  const ref = doc(db, 'matches', matchId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);

    if (!snap.exists()) {
      throw new Error('Match not found');
    }

    const match = snap.data() as OnlineMatchDoc;

    if (match.status !== 'playing') {
      throw new Error('Match is not ready');
    }

    const myPlayerId = getPlayerIdFromUid(match, user.uid);
    if (!myPlayerId) {
      throw new Error('You are not a participant of this match');
    }

    if (match.state.currentPlayer !== myPlayerId) {
      throw new Error('Not your turn');
    }

    const nextState = toRemoteState(gameReducer(match.state, action));

    tx.update(ref, {
      state: nextState,
      status: nextState.status === 'finished' ? 'finished' : match.status,
      updatedAt: Date.now(),
      serverUpdatedAt: serverTimestamp(),
      version: (match.version ?? 0) + 1,
    });
  });
}

export async function rollOnlineDice(matchId: string) {
  const value = Math.floor(Math.random() * 6) + 1;

  await submitMatchAction(matchId, {
    type: 'ROLL_DICE',
    payload: { value },
  });
}

export async function connectOnlinePoints(
  matchId: string,
  a: number,
  b: number,
) {
  await submitMatchAction(matchId, {
    type: 'CONNECT_POINTS',
    payload: { a, b },
  });
}

export async function endOnlineTurn(matchId: string) {
  await submitMatchAction(matchId, {
    type: 'END_TURN',
  });
}