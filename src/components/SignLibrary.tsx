import { useState } from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';
import { SIGN_DICTIONARY, SignEntry } from '../data/signDictionary';

export function SignLibrary() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const [filter, setFilter] = useState<'all' | 'letter' | 'number' | 'phrase'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<SignEntry | null>(null);

  if (mode !== 'library') return null;

  const filtered = SIGN_DICTIONARY.filter((e) => {
    if (filter !== 'all' && e.category !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        e.sign.toLowerCase().includes(q) ||
        e.chinese.includes(q) ||
        e.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 flex items-center justify-center pointer-events-auto"
      style={{ zIndex: 25 }}
    >
      <div className="glass-panel p-6 max-w-2xl w-full mx-6 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-glow-cyan">手语资料库</h2>
            <p className="text-white/40 text-sm mt-0.5">
              {SIGN_DICTIONARY.length} 个手势
            </p>
          </div>
          <button
            onClick={() => setMode('detect')}
            className="text-white/40 hover:text-white transition text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Search and filter */}
        <div className="flex items-center gap-3 mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索手势..."
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-neon-cyan/50"
          />
          <div className="flex gap-1">
            {(['all', 'letter', 'number', 'phrase'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs rounded-lg transition ${
                  filter === f
                    ? 'bg-neon-cyan/20 text-neon-cyan'
                    : 'bg-white/5 text-white/40 hover:text-white/60'
                }`}
              >
                {f === 'all' ? '全部' : f === 'letter' ? '字母' : f === 'number' ? '数字' : '手势'}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {selected ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <button
                onClick={() => setSelected(null)}
                className="text-xs text-neon-cyan hover:text-neon-cyan/80 mb-4 flex items-center gap-1"
              >
                ← 返回列表
              </button>
              <div className="text-center mb-6">
                <span className="text-6xl">{selected.emoji}</span>
                <h3 className="text-4xl font-display font-bold text-glow-cyan mt-3">
                  {selected.sign}
                </h3>
                <div className="text-xl text-neon-amber mt-1">{selected.chinese}</div>
              </div>
              <div className="space-y-4">
                <div className="glass-card p-4">
                  <div className="text-xs font-display text-white/40 tracking-wider mb-2">
                    DESCRIPTION
                  </div>
                  <p className="text-white/70 text-sm">{selected.description}</p>
                </div>
                <div className="glass-card p-4">
                  <div className="text-xs font-display text-neon-lime tracking-wider mb-2">
                    动作指导
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed">{selected.instruction}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 text-xs rounded-full ${
                      selected.difficulty === 1
                        ? 'bg-neon-lime/20 text-neon-lime'
                        : selected.difficulty === 2
                        ? 'bg-neon-amber/20 text-neon-amber'
                        : 'bg-neon-magenta/20 text-neon-magenta'
                    }`}
                  >
                    难度 {selected.difficulty}
                  </span>
                  <span className="px-3 py-1 text-xs rounded-full bg-white/10 text-white/50">
                    {selected.category === 'letter'
                      ? '字母'
                      : selected.category === 'number'
                      ? '数字'
                      : '手势'}
                  </span>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {filtered.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => setSelected(entry)}
                  className="glass-card p-3 text-center hover:bg-white/10 transition group"
                >
                  <div className="text-2xl mb-1">{entry.emoji}</div>
                  <div className="text-lg font-display font-bold text-white group-hover:text-neon-cyan transition">
                    {entry.sign}
                  </div>
                  <div className="text-xs text-white/40 mt-0.5">{entry.chinese}</div>
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full text-center text-white/30 py-12">
                  没有找到匹配的手势
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
