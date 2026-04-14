// LogMealModal.jsx — Overlay modal triggered by FAB / bottom nav
// State machine: CLOSED → OPEN_IDLE → SUBMITTING → SUCCESS | ERROR_MANUAL
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { parseMeal } from '@services/ai.js';
import useAppStore from '@store/useAppStore.js';
import DataChip from '@components/ui/DataChip.jsx';
import Button from '@components/ui/Button.jsx';
import toast from 'react-hot-toast';

const MOODS = [
  { label: 'Energetic', icon: 'bolt',             color: 'primary' },
  { label: 'Stressed',  icon: 'mood_bad',          color: 'tertiary' },
  { label: 'Tired',     icon: 'bedtime',           color: 'secondary' },
  { label: 'Happy',     icon: 'sentiment_satisfied', color: 'primary' },
];
const CONTEXTS = ['Social', 'Working', 'Relaxed', 'Late Night', 'Rushed'];

export default function LogMealModal() {
  const { logModalOpen, selectedMood, selectedContext, setLogModalOpen, setSelectedMood, setSelectedContext, resetLogModal, user } = useAppStore();

  const [input,   setInput]   = useState('');
  const [status,  setStatus]  = useState('idle');

  function toggleCtx(c) {
    setSelectedContext(selectedContext.includes(c)
      ? selectedContext.filter(x => x !== c)
      : [...selectedContext, c]);
  }

  function handleClose() {
    resetLogModal();
    setInput('');
    setStatus('idle');
  }

  async function handleLog() {
    if (!input.trim()) { toast.error('Describe your meal.'); return; }
    if (!selectedMood)  { toast.error('Select a mood first.'); return; }
    setStatus('submitting');

    const { success, error } = await parseMeal({
      rawInput: input,
      mood:     selectedMood,
      context:  selectedContext,
    });

    if (success) {
      toast.success('Meal logged! 🎉');
      handleClose();
    } else {
      toast.error(error === 'parse_failed'
        ? 'Could not parse that meal. Try being more descriptive.'
        : 'AI unavailable. Try the full Log page for manual entry.'
      );
      setStatus('error');
    }
  }

  return (
    <AnimatePresence>
      {logModalOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-background/70 backdrop-blur-sm z-[60]"
          />

          {/* Modal sheet */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="fixed bottom-0 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-lg md:w-full z-[70] glass-card rounded-t-4xl md:rounded-4xl p-6 space-y-5"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black tracking-tighter">Quick Log</h2>
              <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            {/* Input */}
            <div className="relative">
              <div className="flex items-center bg-surface-container-low rounded-xl px-4 py-3 gap-3 ghost-border focus-within:border-primary border transition-colors">
                <span className="material-symbols-outlined text-primary" style={{ fontSize: 20 }}>restaurant</span>
                <input
                  autoFocus
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="e.g. grilled salmon with asparagus..."
                  className="flex-1 bg-transparent outline-none text-on-surface placeholder:text-on-surface-variant/50 text-sm"
                  onKeyDown={e => e.key === 'Enter' && handleLog()}
                />
                <button className="text-on-surface-variant hover:text-primary transition-colors">
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>mic</span>
                </button>
              </div>
            </div>

            {/* Mood */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Mood *</p>
              <div className="flex flex-wrap gap-2">
                {MOODS.map(m => (
                  <DataChip
                    key={m.label} label={m.label} icon={m.icon} color={m.color}
                    active={selectedMood === m.label}
                    onClick={() => setSelectedMood(selectedMood === m.label ? null : m.label)}
                  />
                ))}
              </div>
            </div>

            {/* Context */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Context</p>
              <div className="flex flex-wrap gap-2">
                {CONTEXTS.map(c => (
                  <DataChip
                    key={c} label={c}
                    active={selectedContext.includes(c)}
                    onClick={() => toggleCtx(c)}
                  />
                ))}
              </div>
            </div>

            {/* CTA */}
            <Button
              onClick={handleLog}
              loading={status === 'submitting'}
              disabled={!input.trim()}
              fullWidth
            >
              {status === 'submitting' ? 'AI is analyzing…' : 'Log with AI'}
            </Button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
