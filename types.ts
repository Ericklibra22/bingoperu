
export enum ViewType {
  DASHBOARD = 'DASHBOARD',
  GAME = 'GAME',
  HISTORY = 'HISTORY',
  PROFILE = 'PROFILE',
  ADMIN = 'ADMIN'
}

export type RoomMode = 'PATTERNS' | 'FULL_CARD';
export type GameStatus = 'BUYING' | 'PLAYING' | 'RESULT';
export type ContentType = 'NEWS' | 'EVENT' | 'INFO';

export interface User {
  username: string;
  password?: string;
  fullName: string;
  dni: string;
  email: string;
  phone: string;
  country: string;
  birthDate: string;
  balance: number;
  avatar: string;
  isMaster: boolean;
  totalWins?: number;
  registrationDate: number;
  verified?: boolean;
}

export interface Transaction {
  id: string;
  username: string;
  amount: number;
  type: 'BUY_CARD' | 'WIN_PRIZE' | 'DEPOSIT';
  description: string;
  timestamp: number;
  roundId?: string;
}

export interface ActiveRound {
  id: string;
  mode: RoomMode;
  status: GameStatus;
  startTime: number;
  pot: number;
  calledNumbers: number[];
  ballSequence: number[];
  winners: WinnerEntry[];
  patternName?: string;
}

export interface BingoCard {
  id: string;
  username: string;
  numbers: number[][];
  marked: boolean[][];
  isWinner: boolean;
  roundId: string;
  cost?: number;
}

export interface WinnerEntry {
  username: string;
  prize: number;
  roundId: string;
  timestamp: number;
}

export interface RoomConfig {
  mode: RoomMode;
  name: string;
  description: string;
  entryFee: number;
  rules: string[];
  winConditionText: string;
}

export interface GlobalSettings {
  casinoName: string;
  casinoTheme: 'red' | 'gold' | 'purple';
  welcomeMessage: string;
  allowNewRegistrations: boolean;
  maintenanceMode: boolean;
  enableBots: boolean;
  // Landing Page Content
  landingHeroTitle: string;
  landingHeroSubtitle: string;
  landingFeature1Title: string;
  landingFeature1Desc: string;
  landingFeature2Title: string;
  landingFeature2Desc: string;
  landingFeature3Title: string;
  landingFeature3Desc: string;
}

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  excerpt: string;
  badge?: string;
  timestamp: number;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  groundingSources?: any[];
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

export interface BingoRoom {
  id: string;
  name: string;
  activePlayers: number;
  jackpot: number;
  status: 'waiting' | 'playing';
}

export interface OnlinePlayer {
  id: string;
  name: string;
  avatar: string;
  isReady: boolean;
  status: string;
}
