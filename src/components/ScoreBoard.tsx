import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GameState } from '../types/game';
import { COLORS } from '../theme/colors';

type Props = {
  state: GameState;
};

export default function ScoreBoard({ state }: Props) {
  return (
    <View style={styles.row}>
      <View style={[styles.card, state.currentPlayer === 'p1' && styles.activeBlue]}>
        <Text style={styles.label}>Player 1</Text>
        <Text style={styles.score}>{state.players.p1.score}</Text>
        <Text style={styles.meta}>{Math.ceil(state.players.p1.remainingTotalMs / 1000)}s</Text>
      </View>

      <View style={[styles.card, state.currentPlayer === 'p2' && styles.activeRed]}>
        <Text style={styles.label}>Player 2</Text>
        <Text style={styles.score}>{state.players.p2.score}</Text>
        <Text style={styles.meta}>{Math.ceil(state.players.p2.remainingTotalMs / 1000)}s</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
      row: {
    flexDirection: 'row',
    gap: 10,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeBlue: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  activeRed: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerSoft,
  },
  label: {
    color: COLORS.subText,
    fontSize: 13,
    marginBottom: 4,
  },
  score: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '800',
  },
  meta: {
    color: COLORS.subText,
    marginTop: 4,
  },
});