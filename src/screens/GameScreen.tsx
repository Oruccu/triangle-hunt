import React, { useEffect } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import DicePanel from '../components/DicePanel';
import GameBoard from '../components/GameBoard';
import PrimaryButton from '../components/PrimaryButton';
import ScoreBoard from '../components/ScoreBoard';
import TurnTimer from '../components/TurnTimer';
import { useGameController } from '../hooks/useGameController';
import { RootStackParamList } from '../navigation/types';
import { COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

export default function GameScreen({ navigation, route }: Props) {
  const { mode, matchId, myPlayerId } = route.params;

  const {
    state,
    selectedPointId,
    onlineRoomStatus,
    rollDice,
    onPointPress,
    endTurn,
    canInteract,
  } = useGameController({
    mode,
    matchId,
    myPlayerId,
  });

  useEffect(() => {
    if (state.status !== 'finished') return;

    navigation.replace('Result', {
      score1: state.players.p1.score,
      score2: state.players.p2.score,
      winner: state.winner ?? 'draw',
      mode,
    });
  }, [state.status, state.players, state.winner, navigation, mode]);

  const statusText =
    mode === 'online'
      ? onlineRoomStatus === 'waiting'
        ? 'Online Match / Waiting for Player 2'
        : `Online Match / You: ${myPlayerId ?? '-'} / Turn: ${state.currentPlayer}`
      : mode === 'ai'
        ? `AI Match / Turn: ${state.currentPlayer}`
        : `Local Match / Turn: ${state.currentPlayer}`;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScoreBoard state={state} />

        {mode !== 'online' ? (
          <TurnTimer remainingMs={state.turnTimeLeftMs} />
        ) : null}

        <View style={styles.statusBox}>
          <Text style={styles.statusTitle}>Status</Text>
          <Text style={styles.statusText}>{statusText}</Text>
          <Text style={styles.statusSubText}>
            Tap one point, then tap another point to draw an edge.
          </Text>
        </View>

        <DicePanel
          state={state}
          canInteract={canInteract}
          onRollDice={rollDice}
          onEndTurn={endTurn}
        />

        <GameBoard
          state={state}
          selectedPointId={selectedPointId}
          onPointPress={onPointPress}
        />

        <View style={styles.bottomActions}>
          <PrimaryButton
            title="Back to Home"
            onPress={() => navigation.popToTop()}
            variant="ghost"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 14,
    paddingBottom: 28,
  },
  statusBox: {
    marginTop: 10,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  statusTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  statusText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  statusSubText: {
    color: COLORS.subText,
    marginTop: 4,
  },
  bottomActions: {
    marginTop: 10,
  },
});