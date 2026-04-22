import React from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import { RootStackParamList } from '../navigation/types';
import { COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Triangle Hunt</Text>
        <Text style={styles.subtitle}>
          Roll the dice, connect two dots, create triangles, and finish with the highest score.
        </Text>

        <View style={styles.card}>
          <PrimaryButton
            title="Local 2 Player"
            onPress={() => navigation.navigate('Game', { mode: 'local' })}
          />
          <PrimaryButton
            title="Play vs AI"
            onPress={() => navigation.navigate('Game', { mode: 'ai' })}
          />
          <PrimaryButton
            title="Online Lobby"
             onPress={() => navigation.navigate('OnlineLobby')}
            variant="ghost"
          />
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
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 10,
    color: COLORS.subText,
    textAlign: 'center',
    lineHeight: 22,
        marginBottom: 24,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
});