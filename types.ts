// Line value represents the sum of 3 coins.
// Convention (Standard Divination / Zhu Xi):
// Head (3) - Yang Face - The side with Manchu script (Back/Reverse). Represents Light/Sky.
// Tail (2) - Yin Face - The side with Chinese Characters (Front/Obverse). Represents Heavy/Earth.
//
// 6 = 2+2+2 (Old Yin) - All Chinese (Tails) - X
// 7 = 2+2+3 (Young Yang) - 2 Chinese, 1 Manchu - —
// 8 = 2+3+3 (Young Yin) - 1 Chinese, 2 Manchu - - -
// 9 = 3+3+3 (Old Yang) - All Manchu (Heads) - O

export type LineValue = 6 | 7 | 8 | 9;

export interface CoinState {
  value: 2 | 3; // 2 = Tail (Chinese), 3 = Head (Manchu)
  rotation: number;
  x: number;
  y: number;
}

export interface HexagramData {
  name: string;
  pinyin: string;
  symbol: string; // Binary string like "111000" (1=Yang, 0=Yin)
  nature: string; // e.g., "Heaven over Earth"
  judgment: string; // The core text
  image: string; // The imagery text
}

export interface DivinationSession {
  id: string;
  timestamp: number;
  lines: LineValue[]; // Array of 6 lines, index 0 is bottom
  originalHexagram: HexagramData;
  transformedHexagram?: HexagramData;
  chatHistory: ChatMessage[];
}

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
}

export enum AppState {
  WELCOME,
  TOSSING,
  ANALYZING,
  RESULT,
}