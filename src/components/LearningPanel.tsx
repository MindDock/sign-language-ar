import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { LESSONS, getSignEntry } from '../data/signDictionary';
import { signMatchesTarget } from '../engine/signClassifier';

export function LearningPanel() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const lessonProgress = useStore((s) => s.lessonProgress);
  const startLesson = useStore((s) => s.startLesson);
  const endLesson = useStore((s) => s.endLesson);
  const practiceTarget = useStore((s) => s.practiceTarget);
  const currentSign = useStore((s) => s.currentSign);

  const matchedRef = useRef(false);

  // Poll for match using equivalence groups (F≈OK, V≈Peace≈2, etc.)
  useEffect(() => {
    if (!practiceTarget) return;
    matchedRef.current = false;

    const interval = setInterval(() => {
      if (matchedRef.current) return;
      const { currentSign: cs, lessonProgress: lp } = useStore.getState();
      if (!cs || !lp) return;

      if (signMatchesTarget(cs.sign, practiceTarget)) {
        matchedRef.current = true;
        clearInterval(interval);
        setTimeout(() => {
          const state = useStore.getState();
          const lp2 = state.lessonProgress;
          if (!lp2) return;
          state.advanceLesson();
          const lesson = LESSONS.find((l) => l.id === lp2.lessonId);
          if (lesson) {
            const nextIdx = lp2.currentIdx + 1;
            if (nextIdx < lesson.signs.length) {
              state.setPracticeTarget(lesson.signs[nextIdx]);
            } else {
              state.setPracticeTarget(null);
            }
          }
        }, 800);
      }
    }, 150);

    return () => clearInterval(interval);
  }, [practiceTarget]);

  if (mode !== 'learn') return null;

  const currentLesson = lessonProgress
    ? LESSONS.find((l) => l.id === lessonProgress.lessonId)
    : null;

  const targetEntry = practiceTarget ? getSignEntry(practiceTarget) : null;
  const isMatch = currentSign ? signMatchesTarget(currentSign.sign, practiceTarget || '') : false;
  const isComplete =
    lessonProgress && currentLesson && lessonProgress.currentIdx >= currentLesson.signs.length;

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 25 }}>
      {/* Lesson selector (when no active lesson) */}
      {!lessonProgress && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute inset-0 flex items-center justify-center pointer-events-auto"
        >
          <div className="glass-panel p-8 max-w-xl w-full mx-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-display font-bold text-glow-cyan">
                  手语学习中心
                </h2>
                <p className="text-white/50 text-sm mt-1">选择课程开始学习</p>
              </div>
              <button
                onClick={() => setMode('detect')}
                className="text-white/40 hover:text-white transition text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              {LESSONS.map((lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => startLesson(lesson.id, lesson.signs)}
                  className="w-full text-left glass-card p-4 hover:bg-white/10 transition group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-display font-semibold text-white group-hover:text-neon-cyan transition">
                        {lesson.titleCn}
                      </div>
                      <div className="text-xs text-white/40 mt-0.5">{lesson.title}</div>
                      <div className="text-sm text-white/50 mt-1">{lesson.description}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] rounded-full ${
                          lesson.difficulty === 1
                            ? 'bg-neon-lime/20 text-neon-lime'
                            : lesson.difficulty === 2
                            ? 'bg-neon-amber/20 text-neon-amber'
                            : 'bg-neon-magenta/20 text-neon-magenta'
                        }`}
                      >
                        Lv.{lesson.difficulty}
                      </span>
                      <span className="text-white/30 text-xs">{lesson.signs.length} 个手势</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Active lesson */}
      {lessonProgress && currentLesson && !isComplete && (
        <>
          {/* Progress bar */}
          <div className="absolute top-16 left-1/2 -translate-x-1/2 w-full max-w-md px-6 pointer-events-auto">
            <div className="glass-panel px-5 py-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-display text-white/60 tracking-wider">
                  {currentLesson.titleCn}
                </span>
                <button onClick={endLesson} className="text-xs text-white/40 hover:text-white">
                  退出
                </button>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-neon-cyan to-neon-lime rounded-full"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${(lessonProgress.currentIdx / currentLesson.signs.length) * 100}%`,
                    }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span className="text-xs text-white/50">
                  {lessonProgress.currentIdx}/{currentLesson.signs.length}
                </span>
              </div>
            </div>
          </div>

          {/* Target sign — right side */}
          <AnimatePresence mode="wait">
            {targetEntry && (
              <motion.div
                key={practiceTarget}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-auto max-w-[280px]"
              >
                <div
                  className={`glass-panel px-6 py-5 text-center transition-all duration-300 ${
                    isMatch ? 'ring-2 ring-neon-lime shadow-lg shadow-neon-lime/20' : ''
                  }`}
                >
                  <div className="text-xs font-display text-white/40 tracking-wider mb-2">
                    请做出以下手势
                  </div>
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <span className="text-3xl">{targetEntry.emoji}</span>
                    <span className="text-4xl font-display font-bold text-glow-cyan">
                      {practiceTarget}
                    </span>
                  </div>
                  <div className="text-base text-neon-amber">{targetEntry.chinese}</div>
                  <div className="mt-2 text-sm text-white/50 leading-relaxed">
                    {targetEntry.instruction}
                  </div>

                  {isMatch && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-3 text-neon-lime font-display font-bold text-lg"
                    >
                      MATCHED!
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Lesson complete */}
      {isComplete && currentLesson && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 flex items-center justify-center pointer-events-auto"
        >
          <div className="glass-panel p-8 text-center max-w-sm">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-2xl font-display font-bold text-glow-cyan mb-2">
              课程完成！
            </h2>
            <p className="text-white/60 mb-2">{currentLesson.titleCn}</p>
            <div className="text-3xl font-display font-bold text-neon-lime mb-4">
              {lessonProgress!.score} / {currentLesson.signs.length}
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => startLesson(currentLesson.id, currentLesson.signs)}
                className="px-5 py-2 bg-neon-cyan/20 text-neon-cyan rounded-lg hover:bg-neon-cyan/30 transition font-display text-sm"
              >
                重新练习
              </button>
              <button
                onClick={endLesson}
                className="px-5 py-2 bg-white/10 text-white/70 rounded-lg hover:bg-white/20 transition font-display text-sm"
              >
                返回列表
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
