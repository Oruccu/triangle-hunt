import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import GameScreen from '../screens/GameScreen';
import ResultScreen from '../screens/ResultScreen';
import OnlineLobbyScreen from '../screens/OnlineLobbyScreen';

import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{ headerTitleAlign: 'center' }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Triangle Hunt' }}
        />
        <Stack.Screen
          name="Game"
          component={GameScreen}
          options={{ title: 'Game' }}
        />
        <Stack.Screen
          name="Result"
          component={ResultScreen}
          options={{ title: 'Result' }}
        />
        <Stack.Screen
          name="OnlineLobby"
          component={OnlineLobbyScreen}
          options={{ title: 'Online Lobby' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}