import { HEXAGRAM_LOOKUP } from '../constants';
import { HexagramData, LineValue } from '../types';

export const getBinaryFromLines = (lines: LineValue[], transformed: boolean): string => {
  // Bottom line is index 0, matches typical binary LSB order if we treat bottom as LSB, 
  // but strings are usually MSB left.
  // In Hexagram lookup, let's assume standard representation: Bottom line is 1st char? 
  // No, conventionally in computer representations, left is top, right is bottom or vice versa.
  // Let's stick to: index 0 (bottom) maps to char index 0 for simplicity in this specific lookup table logic.
  
  return lines.map(line => {
    if (transformed) {
      // Old Yin (6) -> Yang (1)
      // Young Yang (7) -> Yang (1)
      // Young Yin (8) -> Yin (0)
      // Old Yang (9) -> Yin (0)
      if (line === 6) return '1';
      if (line === 7) return '1';
      if (line === 8) return '0';
      if (line === 9) return '0';
    } else {
      // Standard
      // Old Yin (6) -> Yin (0)
      // Young Yang (7) -> Yang (1)
      // Young Yin (8) -> Yin (0)
      // Old Yang (9) -> Yang (1)
      if (line === 6) return '0';
      if (line === 7) return '1';
      if (line === 8) return '0';
      if (line === 9) return '1';
    }
    return '0';
  }).join('');
};

export const getHexagramData = (lines: LineValue[], transformed: boolean = false): HexagramData => {
  const binaryKey = getBinaryFromLines(lines, transformed);
  const info = HEXAGRAM_LOOKUP[binaryKey] || { name: "Unknown", pinyin: "Unknown", nature: "Unknown" };
  
  return {
    name: info.name,
    pinyin: info.pinyin,
    symbol: binaryKey,
    nature: info.nature,
    judgment: "", // Will be filled by AI
    image: ""     // Will be filled by AI
  };
};

export const hasMovingLines = (lines: LineValue[]): boolean => {
  return lines.some(l => l === 6 || l === 9);
};

export const getMovingLinePositions = (lines: LineValue[]): number[] => {
  // Returns 1-based indices (1 is bottom, 6 is top)
  return lines.map((l, i) => (l === 6 || l === 9 ? i + 1 : 0)).filter(i => i !== 0);
};