import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { getSignEntry } from '../data/signDictionary';

export function TranslationHUD() {
  const currentSign = useStore((s) => s.currentSign);
  const handsDetected = useStore((s) => s.handsDetected);
  const fps = useStore((s) => s.fps);
  const mpReady = useStore((s) => s.mpReady);
  const sentence = useStore((s) => s.sentence);
  const addToSentence = useStore((s) => s.addToSentence);
  const clearSentence = useStore((s) => s.clearSentence);
  const showDebug = useStore((s) => s.showDebug);
  const mode = useStore((s) => s.mode);

  const entry = currentSign ? getSignEntry(currentSign.sign) : null;

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 20 }}>
      {/* Top status bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full ${mpReady ? 'bg-neon-lime animate-pulse' : 'bg-red-500'}`} />
          <span className="text-xs font-display tracking-wider text-white/60">
            {mpReady ? 'SIGNVERSE ACTIVE' : 'INITIALIZING...'}
          </span>
        </div>
        {showDebug && (
          <div className="flex items-center gap-4 text-xs text-white/40 font-mono">
            <span>FPS: {fps}</span>
            <span>HANDS: {handsDetected}</span>
          </div>
        )}
      </div>

      {/* Main recognition display */}
      <AnimatePresence>
        {currentSign && mode === 'detect' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 pointer-events-auto"
          >
            <div className="glass-panel px-8 py-5 text-center min-w-[200px]">
              <div className="flex items-center justify-center gap-3 mb-2">
                {entry?.emoji && <span className="text-3xl">{entry.emoji}</span>}
                <span className="text-4xl font-display font-bold text-glow-cyan">
                  {currentSign.sign}
                </span>
              </div>
              <div className="text-lg text-neon-amber font-medium">{currentSign.chinese}</div>
              <div className="mt-2 flex items-center justify-center gap-2">
                <div className="confidence-bar">
                  <div
                    className="confidence-fill"
                    style={{ width: `${currentSign.confidence * 100}%` }}
                  />
                </div>
                <span className="text-xs text-white/50">
                  {Math.round(currentSign.confidence * 100)}%
                </span>
              </div>
              <div className="mt-2 text-xs text-white/40 uppercase tracking-wider">
                {currentSign.category === 'letter'
                  ? '字母'
                  : currentSign.category === 'number'
                  ? '数字'
                  : '手势'}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sentence builder */}
      {mode === 'detect' && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 w-full max-w-2xl px-6">
          <div className="glass-panel px-6 py-4 pointer-events-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-display text-white/50 tracking-wider">TRANSLATION</span>
              <div className="flex gap-2">
                {currentSign && (
                  <button
                    onClick={() => addToSentence(currentSign.sign)}
                    className="px-3 py-1 text-xs bg-neon-cyan/20 text-neon-cyan rounded hover:bg-neon-cyan/30 transition"
                  >
                    + 添加
                  </button>
                )}
                <button
                  onClick={clearSentence}
                  className="px-3 py-1 text-xs bg-white/10 text-white/60 rounded hover:bg-white/20 transition"
                >
                  清除
                </button>
              </div>
            </div>
            <div className="min-h-[32px] text-xl font-medium text-white tracking-wide">
              {sentence || (
                <span className="text-white/20 text-sm">做手语手势来构建翻译内容...</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sign guidance tooltip */}
      <AnimatePresence>
        {entry && mode === 'detect' && (
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            className="absolute right-6 top-1/2 -translate-y-1/2 max-w-[260px] pointer-events-auto"
          >
            <div className="glass-panel px-5 py-4">
              <div className="text-xs font-display text-neon-lime tracking-wider mb-2">
                GUIDANCE
              </div>
              <p className="text-sm text-white/70 leading-relaxed">{entry.instruction}</p>
              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 text-[10px] rounded-full ${
                    entry.difficulty === 1
                      ? 'bg-neon-lime/20 text-neon-lime'
                      : entry.difficulty === 2
                      ? 'bg-neon-amber/20 text-neon-amber'
                      : 'bg-neon-magenta/20 text-neon-magenta'
                  }`}
                >
                  {entry.difficulty === 1 ? '简单' : entry.difficulty === 2 ? '中等' : '困难'}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* No hands detected hint */}
      <AnimatePresence>
        {handsDetected === 0 && mpReady && mode === 'detect' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
          >
            <div className="text-6xl mb-4 animate-float">🤚</div>
            <p className="text-white/40 text-sm font-display tracking-wider">
              将手放在摄像头前开始识别
            </p>
            <p className="text-white/25 text-xs mt-2">
              PLACE YOUR HAND IN FRONT OF THE CAMERA
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
