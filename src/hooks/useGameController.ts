import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { createInitialState, gameReducer } from '../game/reducer';
import { chooseBestAiMove } from '../game/engine/ai';
import { GameMode, PlayerId } from '../types/game';
import { ensureAnonymousAuth } from '../services/auth';
import {
  connectOnlinePoints,
  endOnlineTurn,
  listenOnlineMatch,
  rollOnlineDice,
} from '../services/onlineMatch';

export function useGameController(params: {
  mode: GameMode;
  seed?: number;
  matchId?: string;
  myPlayerId?: PlayerId;
}) {
  const { mode, seed = 42, matchId, myPlayerId } = params;

  const [state, dispatch] = useReducer(gameReducer, createInitialState(mode, seed));

  const [onlineRoomStatus, setOnlineRoomStatus] = useState<'waiting' | 'playing' | 'finished'>(
    mode === 'online' ? 'waiting' : 'playing',
  );
  const [onlineSelectedPointId, setOnlineSelectedPointId] = useState<number | null>(null);

  useEffect(() => {
    dispatch({ type: 'INIT', payload: { mode, seed } });
    setOnlineSelectedPointId(null);
    setOnlineRoomStatus(mode === 'online' ? 'waiting' : 'playing');
  }, [mode, seed]);

  useEffect(() => {
    if (mode !== 'online') return;
    void ensureAnonymousAuth().catch(console.warn);
  }, [mode]);

  useEffect(() => {
    if (mode === 'online') return;

    const id = setInterval(() => {
      dispatch({ type: 'TICK', payload: { deltaMs: 250 } });
    }, 250);

    return () => clearInterval(id);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'ai') return;
    if (state.status !== 'playing') return;
    if (state.currentPlayer !== 'p2') return;

    if (state.movesLeft === 0) {
      const id = setTimeout(() => {
        dispatch({
          type: 'ROLL_DICE',
          payload: { value: Math.floor(Math.random() * 6) + 1 },
        });
      }, 400);

      return () => clearTimeout(id);
    }

    const id = setTimeout(() => {
      const move = chooseBestAiMove(state);

      if (!move) {
        dispatch({ type: 'END_TURN' });
        return;
      }

      dispatch({
        type: 'CONNECT_POINTS',
        payload: { a: move.a, b: move.b },
      });
    }, 450);

    return () => clearTimeout(id);
  }, [mode, state]);

  useEffect(() => {
    if (mode !== 'online' || !matchId) return;

    const unsub = listenOnlineMatch(matchId, (snapshot) => {
      if (!snapshot) return;

      setOnlineRoomStatus(snapshot.status);
      dispatch({ type: 'HYDRATE_REMOTE', payload: snapshot.state });
    });

    return unsub;
  }, [mode, matchId]);

  useEffect(() => {
    if (mode !== 'online') return;
    if (!myPlayerId) return;

    if (state.currentPlayer !== myPlayerId) {
      setOnlineSelectedPointId(null);
    }
  }, [mode, state.currentPlayer, myPlayerId]);

  const rollDice = useCallback(() => {
    if (mode === 'online') {
      if (!matchId) return;
      void rollOnlineDice(matchId).catch(console.warn);
      return;
    }

    const value = Math.floor(Math.random() * 6) + 1;
    dispatch({ type: 'ROLL_DICE', payload: { value } });
  }, [mode, matchId]);

  const onPointPress = useCallback(
    (pointId: number) => {
      if (state.status !== 'playing') return;
      if (state.movesLeft <= 0) return;

      if (mode === 'online') {
        if (!matchId || !myPlayerId) return;
        if (onlineRoomStatus !== 'playing') return;
        if (state.currentPlayer !== myPlayerId) return;

        if (onlineSelectedPointId === null) {
          setOnlineSelectedPointId(pointId);
          return;
        }

        if (onlineSelectedPointId === pointId) {
          setOnlineSelectedPointId(null);
          return;
        }

        const firstPointId = onlineSelectedPointId;
        setOnlineSelectedPointId(null);

        void connectOnlinePoints(matchId, firstPointId, pointId).catch(console.warn);
        return;
      }

      if (state.selectedPointId === null) {
        dispatch({ type: 'SELECT_POINT', payload: { pointId } });
        return;
      }

      if (state.selectedPointId === pointId) {
        dispatch({ type: 'SELECT_POINT', payload: { pointId: null } });
        return;
      }

      dispatch({
        type: 'CONNECT_POINTS',
        payload: { a: state.selectedPointId, b: pointId },
      });
    },
    [
      state,
      mode,
      matchId,
      myPlayerId,
      onlineRoomStatus,
      onlineSelectedPointId,
    ],
  );

  const endTurn = useCallback(() => {
    if (mode === 'online') {
      if (!matchId) return;
      void endOnlineTurn(matchId).catch(console.warn);
      return;
    }

    dispatch({ type: 'END_TURN' });
  }, [mode, matchId]);

  const restart = useCallback(() => {
    dispatch({ type: 'INIT', payload: { mode, seed } });
    setOnlineSelectedPointId(null);
  }, [mode, seed]);

  const canInteract = useMemo(() => {
    if (state.status !== 'playing') return false;

    if (mode !== 'online') {
      return true;
    }

    if (!myPlayerId) return false;
    if (onlineRoomStatus !== 'playing') return false;

    return state.currentPlayer === myPlayerId;
  }, [state.status, state.currentPlayer, mode, myPlayerId, onlineRoomStatus]);

  const selectedPointId = mode === 'online' ? onlineSelectedPointId : state.selectedPointId;

  return {
    state,
    selectedPointId,
    onlineRoomStatus,
    canInteract,
    rollDice,
    onPointPress,
    endTurn,
    restart,
  };
}