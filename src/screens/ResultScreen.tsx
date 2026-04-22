import React from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import { RootStackParamList } from '../navigation/types';
import { COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

export default function ResultScreen({ navigation, route }: Props) {
  const { score1, score2, winner, mode } = route.params;

  const winnerText =
    winner === 'draw'
      ? 'Draw'
      : winner === 'p1'
        ? mode === 'ai'
          ? 'You Win'
          : 'Player 1 Wins'
        : mode === 'ai'
          ? 'AI Wins'
          : 'Player 2 Wins';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Game Over</Text>
          <Text style={styles.winner}>{winnerText}</Text>
          <View style={styles.scoreRow}>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>Player 1</Text>
              <Text style={styles.scoreValue}>{score1}</Text>
            </View>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>Player 2</Text>
              <Text style={styles.scoreValue}>{score2}</Text>
            </View>
          </View>

          <PrimaryButton title="Play Again" onPress={() => navigation.replace('Game', { mode })} />
          <PrimaryButton title="Go Home" onPress={() => navigation.popToTop()} variant="ghost" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
        backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  winner: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.accent,
    marginBottom: 18,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  scoreBox: {
    flex: 1,
    backgroundColor: '#F9FAFB',
        borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scoreLabel: {
    color: COLORS.subText,
    marginBottom: 4,
  },
  scoreValue: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '800',
  },
});