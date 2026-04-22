import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GameState } from '../types/game';
import { COLORS } from '../theme/colors';
import PrimaryButton from './PrimaryButton';

type Props = {
  state: GameState;
  canInteract: boolean;
  onRollDice: () => void;
  onEndTurn: () => void;
};

export default function DicePanel({ state, canInteract, onRollDice, onEndTurn }: Props) {
  const shouldRoll = state.movesLeft === 0;

  return (
    <View style={styles.container}>
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Current Turn</Text>
        <Text style={styles.infoValue}>{state.currentPlayer === 'p1' ? 'Player 1' : 'Player 2'}</Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Dice</Text>
        <Text style={styles.infoValue}>{state.diceValue ?? '-'}</Text>
      </View>
  <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Moves Left</Text>
        <Text style={styles.infoValue}>{state.movesLeft}</Text>
      </View>

      {shouldRoll ? (
        <PrimaryButton
          title="Roll Dice"
          onPress={onRollDice}
          disabled={!canInteract || state.status !== 'playing'}
        />
      ) : (
        <PrimaryButton
          title="End Turn"
          onPress={onEndTurn}
          disabled={!canInteract || state.status !== 'playing'}
          variant="ghost"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
        marginTop: 8,
  },
  infoBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoTitle: {
    color: COLORS.subText,
    fontSize: 14,
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
});