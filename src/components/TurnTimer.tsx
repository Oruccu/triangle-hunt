import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';

type Props = {
  remainingMs: number;
  totalMs?: number;
};

export default function TurnTimer({ remainingMs, totalMs = 10_000 }: Props) {
  const ratio = Math.max(0, Math.min(1, remainingMs / totalMs));

  return (
    <View style={styles.wrap}>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${ratio * 100}%` }]} />
      </View>
      <Text style={styles.text}>Turn: {Math.ceil(remainingMs / 1000)}s</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginVertical: 8,
      },
  track: {
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 999,
    overflow: 'hidden',
  },
  bar: {
    height: 10,
    backgroundColor: COLORS.accent,
    borderRadius: 999,
  },
  text: {
    marginTop: 6,
    color: COLORS.subText,
    fontWeight: '600',
  },
});