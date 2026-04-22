export type RootStackParamList = {
  Home: undefined;
  Game: {
    mode: 'local' | 'ai' | 'online';
    myPlayerId?: 'p1' | 'p2';
    matchId?: string;
  };
  Result: {
    score1: number;
    score2: number;
    winner: 'p1' | 'p2' | 'draw';
    mode: 'local' | 'ai' | 'online';
  };
  OnlineLobby: undefined;
};