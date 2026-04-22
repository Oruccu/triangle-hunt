import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';
import { BOARD_HEIGHT, BOARD_WIDTH } from '../game/constants';
import { GameState } from '../types/game';
import { COLORS } from '../theme/colors';

type Props = {
  state: GameState;
  selectedPointId: number | null;
  onPointPress: (pointId: number) => void;
};

export default function GameBoard({ state, selectedPointId, onPointPress }: Props) {
  return (
    <View style={styles.container}>
      <Svg width="100%" height={BOARD_HEIGHT} viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}>
        {state.triangles.map((tri) => {
          const p1 = state.points[tri.a];
          const p2 = state.points[tri.b];
          const p3 = state.points[tri.c];
          const fill = tri.owner === 'p1' ? COLORS.primarySoft : COLORS.dangerSoft;

          return (
            <Polygon
              key={tri.id}
              points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`}
              fill={fill}
              stroke="transparent"
            />
          );
        })}

        {state.edges.map((edge) => {
          const a = state.points[edge.a];
          const b = state.points[edge.b];

          return (
            <Line
              key={edge.id}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={edge.owner === 'p1' ? COLORS.primary : COLORS.danger}
              strokeWidth={2.4}
            />
          );
        })}

        {state.points.map((point) => {
          const selected = selectedPointId === point.id;

          return (
            <Circle
              key={point.id}
              cx={point.x}
              cy={point.y}
              r={selected ? 7 : 5}
              fill={selected ? COLORS.selected : COLORS.dot}
              onPress={() => onPointPress(point.id)}
            />
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginTop: 10,
  },
});