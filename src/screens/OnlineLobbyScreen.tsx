import React, { useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RootStackParamList } from '../navigation/types';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../theme/colors';
import { createOnlineMatch, joinOnlineMatch } from '../services/onlineMatch';

type Props = NativeStackScreenProps<RootStackParamList, 'OnlineLobby'>;

function randomMatchId() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export default function OnlineLobbyScreen({ navigation }: Props) {
  const [matchId, setMatchId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    try {
      setLoading(true);
      const id = randomMatchId();
      const result = await createOnlineMatch(id, 42);

      navigation.navigate('Game', {
        mode: 'online',
        matchId: result.matchId,
        myPlayerId: result.myPlayerId,
      });
    } catch (error) {
      Alert.alert('Error', 'Match could not be created.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!matchId.trim()) {
      Alert.alert('Match ID required');
      return;
    }

    try {
      setLoading(true);
      const code = matchId.trim().toUpperCase();
      const myPlayerId = await joinOnlineMatch(code);

      navigation.navigate('Game', {
        mode: 'online',
        matchId: code,
        myPlayerId,
      });
    } catch (error) {
      Alert.alert('Error', 'Match could not be joined.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Online Lobby</Text>
        <Text style={styles.subtitle}>Create a room or join with a match code.</Text>

        <View style={styles.card}>
          <PrimaryButton
            title={loading ? 'Loading...' : 'Create Match'}
            onPress={handleCreate}
            disabled={loading}
          />

          <TextInput
            value={matchId}
            onChangeText={setMatchId}
            placeholder="Enter Match ID"
            autoCapitalize="characters"
            style={styles.input}
            placeholderTextColor="#9CA3AF"
          />

          <PrimaryButton
            title="Join Match"
            onPress={handleJoin}
            disabled={loading}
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
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.subText,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 22,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 14,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    minHeight: 48,
    paddingHorizontal: 14,
    color: COLORS.text,
    marginTop: 10,
  },
});