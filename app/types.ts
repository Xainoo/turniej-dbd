export interface Player {
  id: number;
  name: string;
  wins: number;
  losses: number;
  time: number;
}

export interface Match {
  id: string;
  player1Id: number;
  player2Id: number;
  player1Time?: number;
  player2Time?: number;
  winner?: number;
  phase: 1 | 2 | 3;
}
