import { create } from 'zustand';
import { SignResult } from '../engine/signClassifier';

export type AppMode = 'detect' | 'learn' | 'library';

export type LessonProgress = {
  lessonId: string;
  currentIdx: number;
  completed: string[];
  score: number;
};

type Store = {
  // App state
  mode: AppMode;
  setMode: (mode: AppMode) => void;

  // Camera
  cameraReady: boolean;
  setCameraReady: (ready: boolean) => void;
  mirror: boolean;
  toggleMirror: () => void;

  // MediaPipe
  mpReady: boolean;
  setMpReady: (ready: boolean) => void;
  fps: number;
  setFps: (fps: number) => void;

  // Detection results
  currentSign: SignResult | null;
  setCurrentSign: (sign: SignResult | null) => void;
  handsDetected: number;
  setHandsDetected: (n: number) => void;

  // Sentence building
  sentence: string;
  addToSentence: (char: string) => void;
  clearSentence: () => void;
  lastAddedSign: string;
  lastAddedTime: number;

  // Recognition history
  history: SignResult[];
  addToHistory: (sign: SignResult) => void;

  // Learning mode
  lessonProgress: LessonProgress | null;
  startLesson: (lessonId: string, signs: string[]) => void;
  advanceLesson: () => void;
  endLesson: () => void;
  practiceTarget: string | null;
  setPracticeTarget: (sign: string | null) => void;

  // UI state
  showEffects: boolean;
  toggleEffects: () => void;
  showDebug: boolean;
  toggleDebug: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

export const useStore = create<Store>((set, get) => ({
  mode: 'detect',
  setMode: (mode) => set({ mode, sidebarOpen: false }),

  cameraReady: false,
  setCameraReady: (ready) => set({ cameraReady: ready }),
  mirror: true,
  toggleMirror: () => set((s) => ({ mirror: !s.mirror })),

  mpReady: false,
  setMpReady: (ready) => set({ mpReady: ready }),
  fps: 0,
  setFps: (fps) => set({ fps }),

  currentSign: null,
  setCurrentSign: (sign) => set({ currentSign: sign }),
  handsDetected: 0,
  setHandsDetected: (n) => set({ handsDetected: n }),

  sentence: '',
  addToSentence: (char) => {
    const now = Date.now();
    const state = get();
    if (state.lastAddedSign === char && now - state.lastAddedTime < 2000) return;
    set({
      sentence: state.sentence + char,
      lastAddedSign: char,
      lastAddedTime: now,
    });
  },
  clearSentence: () => set({ sentence: '', lastAddedSign: '', lastAddedTime: 0 }),
  lastAddedSign: '',
  lastAddedTime: 0,

  history: [],
  addToHistory: (sign) =>
    set((s) => ({
      history: [sign, ...s.history].slice(0, 50),
    })),

  lessonProgress: null,
  startLesson: (lessonId, signs) =>
    set({
      lessonProgress: { lessonId, currentIdx: 0, completed: [], score: 0 },
      practiceTarget: signs[0] || null,
      mode: 'learn',
    }),
  advanceLesson: () =>
    set((s) => {
      if (!s.lessonProgress) return {};
      const next = s.lessonProgress.currentIdx + 1;
      return {
        lessonProgress: {
          ...s.lessonProgress,
          currentIdx: next,
          completed: [...s.lessonProgress.completed, s.practiceTarget || ''],
          score: s.lessonProgress.score + 1,
        },
      };
    }),
  endLesson: () => set({ lessonProgress: null, practiceTarget: null }),
  practiceTarget: null,
  setPracticeTarget: (sign) => set({ practiceTarget: sign }),

  showEffects: true,
  toggleEffects: () => set((s) => ({ showEffects: !s.showEffects })),
  showDebug: false,
  toggleDebug: () => set((s) => ({ showDebug: !s.showDebug })),
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
