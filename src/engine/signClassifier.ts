import { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { LANDMARK } from './mediapipe';

export type SignResult = {
  sign: string;
  confidence: number;
  category: 'letter' | 'number' | 'phrase';
  chinese: string;
};

type FingerState = {
  thumb: boolean;
  index: boolean;
  middle: boolean;
  ring: boolean;
  pinky: boolean;
};

function dist(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + ((a.z || 0) - (b.z || 0)) ** 2);
}

function isFingerExtended(lm: NormalizedLandmark[], tipIdx: number, pipIdx: number, mcpIdx: number): boolean {
  const tip = lm[tipIdx];
  const pip = lm[pipIdx];
  const mcp = lm[mcpIdx];
  const wrist = lm[LANDMARK.WRIST];
  const tipDist = dist(tip, wrist);
  const pipDist = dist(pip, wrist);
  const mcpDist = dist(mcp, wrist);
  return tipDist > pipDist && tipDist > mcpDist * 0.85;
}

function isThumbExtended(lm: NormalizedLandmark[]): boolean {
  const tip = lm[LANDMARK.THUMB_TIP];
  const ip = lm[LANDMARK.THUMB_IP];
  const mcp = lm[LANDMARK.THUMB_MCP];
  const indexMcp = lm[LANDMARK.INDEX_MCP];
  const thumbTipToIndex = dist(tip, indexMcp);
  const ipToIndex = dist(ip, indexMcp);
  return thumbTipToIndex > ipToIndex;
}

function getFingerStates(lm: NormalizedLandmark[]): FingerState {
  return {
    thumb: isThumbExtended(lm),
    index: isFingerExtended(lm, LANDMARK.INDEX_TIP, LANDMARK.INDEX_PIP, LANDMARK.INDEX_MCP),
    middle: isFingerExtended(lm, LANDMARK.MIDDLE_TIP, LANDMARK.MIDDLE_PIP, LANDMARK.MIDDLE_MCP),
    ring: isFingerExtended(lm, LANDMARK.RING_TIP, LANDMARK.RING_PIP, LANDMARK.RING_MCP),
    pinky: isFingerExtended(lm, LANDMARK.PINKY_TIP, LANDMARK.PINKY_PIP, LANDMARK.PINKY_MCP),
  };
}

function fingersCurled(f: FingerState): boolean {
  return !f.index && !f.middle && !f.ring && !f.pinky;
}

function fingersExtended(f: FingerState): boolean {
  return f.index && f.middle && f.ring && f.pinky;
}

function thumbIndexTouching(lm: NormalizedLandmark[]): boolean {
  return dist(lm[LANDMARK.THUMB_TIP], lm[LANDMARK.INDEX_TIP]) < 0.06;
}

function fingerSpread(lm: NormalizedLandmark[], tip1: number, tip2: number): number {
  return dist(lm[tip1], lm[tip2]);
}

type SignPattern = {
  sign: string;
  chinese: string;
  category: 'letter' | 'number' | 'phrase';
  match: (lm: NormalizedLandmark[], f: FingerState) => number;
};

const SIGN_PATTERNS: SignPattern[] = [
  // === ASL ALPHABET ===
  {
    sign: 'A', chinese: 'A', category: 'letter',
    match: (lm, f) => {
      if (fingersCurled(f) && f.thumb) return 0.85;
      return 0;
    },
  },
  {
    sign: 'B', chinese: 'B', category: 'letter',
    match: (lm, f) => {
      if (fingersExtended(f) && !f.thumb) {
        const spread = fingerSpread(lm, LANDMARK.INDEX_TIP, LANDMARK.PINKY_TIP);
        if (spread < 0.12) return 0.9;
        return 0.7;
      }
      return 0;
    },
  },
  {
    sign: 'C', chinese: 'C', category: 'letter',
    match: (lm, f) => {
      const thumbTip = lm[LANDMARK.THUMB_TIP];
      const indexTip = lm[LANDMARK.INDEX_TIP];
      const gap = dist(thumbTip, indexTip);
      const allSemiCurved = !fingersExtended(f) && !fingersCurled(f);
      if (allSemiCurved && gap > 0.06 && gap < 0.18 && f.thumb) return 0.75;
      return 0;
    },
  },
  {
    sign: 'D', chinese: 'D', category: 'letter',
    match: (lm, f) => {
      if (f.index && !f.middle && !f.ring && !f.pinky) {
        const thumbToMiddle = dist(lm[LANDMARK.THUMB_TIP], lm[LANDMARK.MIDDLE_TIP]);
        if (thumbToMiddle < 0.08) return 0.85;
        return 0.6;
      }
      return 0;
    },
  },
  {
    sign: 'F', chinese: 'F', category: 'letter',
    match: (lm, f) => {
      if (thumbIndexTouching(lm) && f.middle && f.ring && f.pinky) return 0.88;
      return 0;
    },
  },
  {
    sign: 'I', chinese: 'I', category: 'letter',
    match: (lm, f) => {
      if (f.pinky && !f.index && !f.middle && !f.ring && !f.thumb) return 0.9;
      return 0;
    },
  },
  {
    sign: 'K', chinese: 'K', category: 'letter',
    match: (lm, f) => {
      if (f.index && f.middle && !f.ring && !f.pinky && f.thumb) {
        const spread = fingerSpread(lm, LANDMARK.INDEX_TIP, LANDMARK.MIDDLE_TIP);
        if (spread > 0.06) return 0.8;
      }
      return 0;
    },
  },
  {
    sign: 'L', chinese: 'L', category: 'letter',
    match: (lm, f) => {
      if (f.index && f.thumb && !f.middle && !f.ring && !f.pinky) {
        const angle = Math.abs(lm[LANDMARK.THUMB_TIP].x - lm[LANDMARK.INDEX_TIP].x);
        if (angle > 0.06) return 0.88;
      }
      return 0;
    },
  },
  {
    sign: 'O', chinese: 'O', category: 'letter',
    match: (lm, f) => {
      const tips = [LANDMARK.INDEX_TIP, LANDMARK.MIDDLE_TIP, LANDMARK.RING_TIP, LANDMARK.PINKY_TIP];
      const allClose = tips.every(t => dist(lm[LANDMARK.THUMB_TIP], lm[t]) < 0.08);
      if (allClose) return 0.82;
      return 0;
    },
  },
  {
    sign: 'S', chinese: 'S', category: 'letter',
    match: (lm, f) => {
      if (fingersCurled(f) && !f.thumb) {
        const thumbOverFingers = lm[LANDMARK.THUMB_TIP].y < lm[LANDMARK.INDEX_PIP].y;
        if (thumbOverFingers) return 0.78;
      }
      return 0;
    },
  },
  {
    sign: 'U', chinese: 'U', category: 'letter',
    match: (lm, f) => {
      if (f.index && f.middle && !f.ring && !f.pinky && !f.thumb) {
        const spread = fingerSpread(lm, LANDMARK.INDEX_TIP, LANDMARK.MIDDLE_TIP);
        if (spread < 0.05) return 0.85;
      }
      return 0;
    },
  },
  {
    sign: 'V', chinese: 'V', category: 'letter',
    match: (lm, f) => {
      if (f.index && f.middle && !f.ring && !f.pinky && !f.thumb) {
        const spread = fingerSpread(lm, LANDMARK.INDEX_TIP, LANDMARK.MIDDLE_TIP);
        if (spread > 0.05) return 0.88;
      }
      return 0;
    },
  },
  {
    sign: 'W', chinese: 'W', category: 'letter',
    match: (lm, f) => {
      if (f.index && f.middle && f.ring && !f.pinky && !f.thumb) return 0.85;
      return 0;
    },
  },
  {
    sign: 'Y', chinese: 'Y', category: 'letter',
    match: (lm, f) => {
      if (f.thumb && f.pinky && !f.index && !f.middle && !f.ring) return 0.9;
      return 0;
    },
  },

  // === NUMBERS ===
  {
    sign: '0', chinese: '零', category: 'number',
    match: (lm, f) => {
      const tips = [LANDMARK.INDEX_TIP, LANDMARK.MIDDLE_TIP, LANDMARK.RING_TIP, LANDMARK.PINKY_TIP];
      const allClose = tips.every(t => dist(lm[LANDMARK.THUMB_TIP], lm[t]) < 0.07);
      if (allClose) return 0.75;
      return 0;
    },
  },
  {
    sign: '1', chinese: '一', category: 'number',
    match: (lm, f) => {
      if (f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) return 0.88;
      return 0;
    },
  },
  {
    sign: '2', chinese: '二', category: 'number',
    match: (lm, f) => {
      if (f.index && f.middle && !f.ring && !f.pinky) {
        const spread = fingerSpread(lm, LANDMARK.INDEX_TIP, LANDMARK.MIDDLE_TIP);
        if (spread > 0.04) return 0.82;
      }
      return 0;
    },
  },
  {
    sign: '3', chinese: '三', category: 'number',
    match: (lm, f) => {
      if (f.index && f.middle && f.ring && !f.pinky && f.thumb) return 0.8;
      return 0;
    },
  },
  {
    sign: '4', chinese: '四', category: 'number',
    match: (lm, f) => {
      if (fingersExtended(f) && !f.thumb) return 0.82;
      return 0;
    },
  },
  {
    sign: '5', chinese: '五', category: 'number',
    match: (lm, f) => {
      if (fingersExtended(f) && f.thumb) {
        const spread = fingerSpread(lm, LANDMARK.INDEX_TIP, LANDMARK.PINKY_TIP);
        if (spread > 0.12) return 0.88;
      }
      return 0;
    },
  },

  // === COMMON PHRASES ===
  {
    sign: 'Thumbs Up', chinese: '棒/好', category: 'phrase',
    match: (lm, f) => {
      if (f.thumb && fingersCurled(f)) {
        const thumbUp = lm[LANDMARK.THUMB_TIP].y < lm[LANDMARK.THUMB_MCP].y;
        if (thumbUp) return 0.9;
      }
      return 0;
    },
  },
  {
    sign: 'OK', chinese: '好的', category: 'phrase',
    match: (lm, f) => {
      if (thumbIndexTouching(lm) && f.middle && f.ring && f.pinky) return 0.88;
      return 0;
    },
  },
  {
    sign: 'Peace', chinese: '和平/耶', category: 'phrase',
    match: (lm, f) => {
      if (f.index && f.middle && !f.ring && !f.pinky) {
        const spread = fingerSpread(lm, LANDMARK.INDEX_TIP, LANDMARK.MIDDLE_TIP);
        if (spread > 0.06) return 0.85;
      }
      return 0;
    },
  },
  {
    sign: 'Rock', chinese: '摇滚', category: 'phrase',
    match: (lm, f) => {
      if (f.index && f.pinky && !f.middle && !f.ring) return 0.88;
      return 0;
    },
  },
  {
    sign: 'Love', chinese: '爱你', category: 'phrase',
    match: (lm, f) => {
      if (f.thumb && f.index && f.pinky && !f.middle && !f.ring) return 0.9;
      return 0;
    },
  },
  {
    sign: 'Open Palm', chinese: '停/你好', category: 'phrase',
    match: (lm, f) => {
      if (fingersExtended(f) && f.thumb) {
        const spread = fingerSpread(lm, LANDMARK.INDEX_TIP, LANDMARK.PINKY_TIP);
        if (spread > 0.15) return 0.82;
      }
      return 0;
    },
  },
  {
    sign: 'Fist', chinese: '握拳/加油', category: 'phrase',
    match: (lm, f) => {
      if (fingersCurled(f) && !f.thumb) return 0.85;
      return 0;
    },
  },
  {
    sign: 'Point', chinese: '指向', category: 'phrase',
    match: (lm, f) => {
      if (f.index && !f.middle && !f.ring && !f.pinky) return 0.8;
      return 0;
    },
  },
  {
    sign: 'Call Me', chinese: '打电话', category: 'phrase',
    match: (lm, f) => {
      if (f.thumb && f.pinky && !f.index && !f.middle && !f.ring) return 0.88;
      return 0;
    },
  },
];

// Temporal smoothing buffer
const BUFFER_SIZE = 8;
const signBuffer: string[] = [];

export function classifySign(landmarks: NormalizedLandmark[]): SignResult | null {
  const fingers = getFingerStates(landmarks);
  let bestMatch: SignResult | null = null;
  let bestConfidence = 0;

  for (const pattern of SIGN_PATTERNS) {
    const confidence = pattern.match(landmarks, fingers);
    if (confidence > bestConfidence && confidence >= 0.6) {
      bestConfidence = confidence;
      bestMatch = {
        sign: pattern.sign,
        confidence,
        category: pattern.category,
        chinese: pattern.chinese,
      };
    }
  }

  // Temporal smoothing
  if (bestMatch) {
    signBuffer.push(bestMatch.sign);
  } else {
    signBuffer.push('');
  }
  if (signBuffer.length > BUFFER_SIZE) signBuffer.shift();

  // Check if the same sign appears in majority of recent frames
  const counts = new Map<string, number>();
  for (const s of signBuffer) {
    if (s) counts.set(s, (counts.get(s) || 0) + 1);
  }

  let stableSign = '';
  let maxCount = 0;
  for (const [sign, count] of counts) {
    if (count > maxCount) {
      maxCount = count;
      stableSign = sign;
    }
  }

  if (maxCount >= Math.ceil(BUFFER_SIZE * 0.5) && stableSign) {
    const pattern = SIGN_PATTERNS.find(p => p.sign === stableSign)!;
    return {
      sign: pattern.sign,
      confidence: bestConfidence,
      category: pattern.category,
      chinese: pattern.chinese,
    };
  }

  return null;
}

// Signs that are physically the same gesture — in learning mode, accept any equivalent
const EQUIVALENCE_GROUPS: string[][] = [
  ['F', 'OK'],
  ['V', 'Peace', '2'],
  ['1', 'D', 'Point'],
  ['A', 'Thumbs Up'],
  ['S', 'Fist'],
  ['Y', 'Call Me'],
  ['B', '4'],
  ['5', 'Open Palm'],
  ['0', 'O'],
];

const equivalenceMap = new Map<string, string[]>();
for (const group of EQUIVALENCE_GROUPS) {
  for (const sign of group) {
    equivalenceMap.set(sign, group);
  }
}

export function signMatchesTarget(detected: string, target: string): boolean {
  if (detected === target) return true;
  const group = equivalenceMap.get(target);
  return group ? group.includes(detected) : false;
}

export function getFingerStateDebug(landmarks: NormalizedLandmark[]): FingerState {
  return getFingerStates(landmarks);
}

export function getAllPatterns(): { sign: string; chinese: string; category: string }[] {
  return SIGN_PATTERNS.map(p => ({ sign: p.sign, chinese: p.chinese, category: p.category }));
}
