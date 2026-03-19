import { HandLandmarker, FilesetResolver, NormalizedLandmark } from '@mediapipe/tasks-vision';

export type HandResult = {
  landmarks: NormalizedLandmark[];
  worldLandmarks: NormalizedLandmark[];
  handedness: 'Left' | 'Right';
};

export type DetectionResult = {
  hands: HandResult[];
  timestamp: number;
};

let handLandmarker: HandLandmarker | null = null;
let lastTimestamp = -1;

export async function initMediaPipe(): Promise<void> {
  const vision = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
  );

  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task',
      delegate: 'GPU',
    },
    numHands: 2,
    runningMode: 'VIDEO',
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
}

export function detectHands(video: HTMLVideoElement, timestamp: number): DetectionResult {
  if (!handLandmarker || timestamp === lastTimestamp) {
    return { hands: [], timestamp };
  }
  lastTimestamp = timestamp;

  const result = handLandmarker.detectForVideo(video, timestamp);
  const hands: HandResult[] = [];

  if (result.landmarks && result.landmarks.length > 0) {
    for (let i = 0; i < result.landmarks.length; i++) {
      hands.push({
        landmarks: result.landmarks[i],
        worldLandmarks: result.worldLandmarks?.[i] || result.landmarks[i],
        handedness: (result.handednesses?.[i]?.[0]?.categoryName as 'Left' | 'Right') || 'Right',
      });
    }
  }

  return { hands, timestamp };
}

export function isReady(): boolean {
  return handLandmarker !== null;
}

// Landmark indices
export const LANDMARK = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
} as const;

export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
];

export const FINGER_GROUPS = {
  thumb: [1, 2, 3, 4],
  index: [5, 6, 7, 8],
  middle: [9, 10, 11, 12],
  ring: [13, 14, 15, 16],
  pinky: [17, 18, 19, 20],
} as const;
