import { useStore } from './store/useStore';
import { CameraView } from './components/CameraView';
import { TranslationHUD } from './components/TranslationHUD';
import { LearningPanel } from './components/LearningPanel';
import { SignLibrary } from './components/SignLibrary';
import { motion, AnimatePresence } from 'framer-motion';

function Sidebar() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const setSidebarOpen = useStore((s) => s.setSidebarOpen);
  const mirror = useStore((s) => s.mirror);
  const toggleMirror = useStore((s) => s.toggleMirror);
  const showEffects = useStore((s) => s.showEffects);
  const toggleEffects = useStore((s) => s.toggleEffects);
  const showDebug = useStore((s) => s.showDebug);
  const toggleDebug = useStore((s) => s.toggleDebug);
  const history = useStore((s) => s.history);

  return (
    <>
      {/* Menu button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed bottom-6 left-6 z-30 w-12 h-12 rounded-full glass-panel flex items-center justify-center hover:bg-white/15 transition pointer-events-auto"
      >
        <span className="text-xl">{sidebarOpen ? '✕' : '☰'}</span>
      </button>

      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-30 pointer-events-auto"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-80 z-40 glass-panel-solid pointer-events-auto overflow-y-auto"
            >
              <div className="p-6">
                {/* Logo */}
                <div className="mb-8">
                  <h1 className="text-2xl font-display font-bold">
                    <span className="text-glow-cyan">SIGN</span>
                    <span className="text-neon-magenta">VERSE</span>
                  </h1>
                  <p className="text-xs text-white/40 mt-1 font-display tracking-wider">
                    AR SIGN LANGUAGE SYSTEM
                  </p>
                </div>

                {/* Mode buttons */}
                <div className="space-y-2 mb-6">
                  <button
                    onClick={() => setMode('detect')}
                    className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center gap-3 ${
                      mode === 'detect'
                        ? 'bg-neon-cyan/20 text-neon-cyan'
                        : 'hover:bg-white/5 text-white/60'
                    }`}
                  >
                    <span className="text-xl">🔍</span>
                    <div>
                      <div className="font-display text-sm font-semibold">实时识别</div>
                      <div className="text-[10px] text-white/40">Real-time Detection</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setMode('learn')}
                    className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center gap-3 ${
                      mode === 'learn'
                        ? 'bg-neon-lime/20 text-neon-lime'
                        : 'hover:bg-white/5 text-white/60'
                    }`}
                  >
                    <span className="text-xl">📚</span>
                    <div>
                      <div className="font-display text-sm font-semibold">学习课程</div>
                      <div className="text-[10px] text-white/40">Learning Center</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setMode('library')}
                    className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center gap-3 ${
                      mode === 'library'
                        ? 'bg-neon-amber/20 text-neon-amber'
                        : 'hover:bg-white/5 text-white/60'
                    }`}
                  >
                    <span className="text-xl">📖</span>
                    <div>
                      <div className="font-display text-sm font-semibold">手语资料库</div>
                      <div className="text-[10px] text-white/40">Sign Dictionary</div>
                    </div>
                  </button>
                </div>

                {/* Settings */}
                <div className="border-t border-white/10 pt-4 mb-6">
                  <div className="text-xs font-display text-white/40 tracking-wider mb-3">
                    SETTINGS
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center justify-between py-2 cursor-pointer">
                      <span className="text-sm text-white/70">镜像模式</span>
                      <ToggleSwitch on={mirror} onToggle={toggleMirror} />
                    </label>
                    <label className="flex items-center justify-between py-2 cursor-pointer">
                      <span className="text-sm text-white/70">粒子特效</span>
                      <ToggleSwitch on={showEffects} onToggle={toggleEffects} />
                    </label>
                    <label className="flex items-center justify-between py-2 cursor-pointer">
                      <span className="text-sm text-white/70">调试信息</span>
                      <ToggleSwitch on={showDebug} onToggle={toggleDebug} />
                    </label>
                  </div>
                </div>

                {/* History */}
                <div className="border-t border-white/10 pt-4">
                  <div className="text-xs font-display text-white/40 tracking-wider mb-3">
                    RECENT ({history.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {history.slice(0, 20).map((h, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 text-xs rounded bg-white/5 text-white/50"
                      >
                        {h.sign}
                      </span>
                    ))}
                    {history.length === 0 && (
                      <span className="text-xs text-white/25">暂无识别记录</span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function ToggleSwitch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`w-10 h-5 rounded-full transition-colors relative ${
        on ? 'bg-neon-cyan/50' : 'bg-white/10'
      }`}
    >
      <div
        className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${
          on ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

// Loading screen
function LoadingScreen() {
  const mpReady = useStore((s) => s.mpReady);
  const cameraReady = useStore((s) => s.cameraReady);

  if (mpReady && cameraReady) return null;

  return (
    <motion.div
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-dark-900 z-50 flex items-center justify-center"
    >
      <div className="text-center">
        <div className="mb-6">
          <h1 className="text-4xl font-display font-bold mb-2">
            <span className="text-glow-cyan">SIGN</span>
            <span className="text-neon-magenta">VERSE</span>
          </h1>
          <p className="text-xs text-white/40 font-display tracking-[0.3em]">
            AR SIGN LANGUAGE SYSTEM
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3 justify-center">
            <div
              className={`w-2 h-2 rounded-full ${
                cameraReady ? 'bg-neon-lime' : 'bg-white/20 animate-pulse'
              }`}
            />
            <span className={cameraReady ? 'text-neon-lime' : 'text-white/40'}>
              {cameraReady ? '摄像头已就绪' : '正在启动摄像头...'}
            </span>
          </div>
          <div className="flex items-center gap-3 justify-center">
            <div
              className={`w-2 h-2 rounded-full ${
                mpReady ? 'bg-neon-lime' : 'bg-white/20 animate-pulse'
              }`}
            />
            <span className={mpReady ? 'text-neon-lime' : 'text-white/40'}>
              {mpReady ? 'AI 模型已加载' : '正在加载 MediaPipe 模型...'}
            </span>
          </div>
        </div>

        <div className="mt-8">
          <div className="w-48 h-0.5 bg-white/10 rounded-full overflow-hidden mx-auto">
            <motion.div
              className="h-full bg-gradient-to-r from-neon-cyan to-neon-magenta rounded-full"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ width: '50%' }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Bottom nav bar
function BottomNav() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const handsDetected = useStore((s) => s.handsDetected);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none">
      <div className="flex items-center justify-center gap-4 pb-6 px-20">
        <button
          onClick={() => setMode('detect')}
          className={`pointer-events-auto nav-btn ${mode === 'detect' ? 'nav-btn-active' : ''}`}
        >
          <span className="text-lg">🔍</span>
          <span className="text-[10px]">识别</span>
          {handsDetected > 0 && mode === 'detect' && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-neon-lime rounded-full animate-pulse" />
          )}
        </button>
        <button
          onClick={() => setMode('learn')}
          className={`pointer-events-auto nav-btn ${mode === 'learn' ? 'nav-btn-active' : ''}`}
        >
          <span className="text-lg">📚</span>
          <span className="text-[10px]">学习</span>
        </button>
        <button
          onClick={() => setMode('library')}
          className={`pointer-events-auto nav-btn ${mode === 'library' ? 'nav-btn-active' : ''}`}
        >
          <span className="text-lg">📖</span>
          <span className="text-[10px]">资料</span>
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="fixed inset-0 bg-dark-900 overflow-hidden">
      <CameraView />
      <TranslationHUD />
      <LearningPanel />
      <SignLibrary />
      <Sidebar />
      <BottomNav />
      <AnimatePresence>
        <LoadingScreen />
      </AnimatePresence>
    </div>
  );
}
