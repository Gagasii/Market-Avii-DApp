export interface GameRound {
  roundId: bigint;
  player: string;
  asset: string;
  betAmount: bigint;
  multiplier: bigint;
  crashPoint: bigint;
  state: number; // 0: IDLE, 1: ACTIVE, 2: COMPLETED
  startTime: bigint;
  cashedOut: boolean;
  cashOutMultiplier: bigint;
}

export interface Asset {
  symbol: string;
  oracleAddress: string;
  isActive: boolean;
}

export enum GameState {
  IDLE = 0,
  ACTIVE = 1,
  COMPLETED = 2
}

export interface GameInfo {
  roundId: bigint;
  currentMultiplier: number;
  isActive: boolean;
  player: string;
  betAmount: string;
  asset: string;
}
