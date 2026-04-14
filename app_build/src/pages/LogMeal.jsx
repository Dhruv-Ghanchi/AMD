// pages/LogMeal.jsx — Meal logging screen + AI parse modal
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseMeal } from '@services/ai.js';
import useAppStore from '@store/useAppStore.js';
import Button from '@components/ui/Button.jsx';
import DataChip from '@components/ui/DataChip.jsx';
import toast from 'react-hot-toast';

const MOODS = [
  { label: 'Energetic',    icon: 'bolt',             color: 'primary' },
  { label: 'Stressed',     icon: 'mood_bad',          color: 'tertiary' },
  { label: 'Tired',        icon: 'bedtime',           color: 'secondary' },
  { label: 'Happy',        icon: 'sentiment_satisfied', color: 'primary' },
  { label: 'Post-Workout', icon: 'exercise',          color: 'secondary' },
];

const CONTEXTS = [
  { label: 'Social',      icon: 'group' },
  { label: 'Working',     icon: 'work' },
  { label: 'Relaxed',     icon: 'spa' },
  { label: 'Late Night',  icon: 'dark_mode' },
  { label: 'Rushed',      icon: 'timer' },
];

// Modal state machine: CLOSED → OPEN_IDLE → SUBMITTING → SUCCESS | ERROR_MANUAL
export default function LogMeal() {
  const { user, goals, selectedMood, selectedContext, setSelectedMood, setSelectedContext } = useAppStore();

  const [input,     setInput]     = useState('');
  const [status,    setStatus]    = useState('idle'); // idle | submitting | error_manual
  const [manualMacros, setManual] = useState({ protein: '', carbs: '', fat: '', calories: '' });

  function toggleContext(label) {
    setSelectedContext(
      selectedContext.includes(label)
        ? selectedContext.filter(c => c !== label)
        : [...selectedContext, label]
    );
  }

  async function handleSubmit() {
    if (!input.trim()) { toast.error('Please describe your meal.'); return; }
    if (!selectedMood)  { toast.error('Please select a mood.'); return; }
    setStatus('submitting');

    const { success, error } = await parseMeal({
      rawInput: input,
      mood:    selectedMood,
      context: selectedContext,
    });

    if (success) {
      toast.success('Meal logged! Dashboard updated.');
      setInput('');
      setSelectedMood(null);
      setSelectedContext([]);
      setStatus('idle');
    } else {
      if (error === 'parse_failed') {
        toast.error('AI could not parse that meal. Enter macros manually.');
        setStatus('error_manual');
      } else {
        toast.error('AI service unavailable. You can enter macros manually.');
        setStatus('error_manual');
      }
    }
  }

  return (
    <div className="max-w-screen-2xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">

        {/* ── Left: Search & Log Flow ────────────────────────────────────── */}
        <section className="space-y-8">
          {/* Hero heading */}
          <div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-on-surface">Meal Logging</h1>
            <p className="text-on-surface-variant mt-2 max-w-md">
              Precision tracking for high-performance biological maintenance. Log your intake with AI-assisted discovery.
            </p>
          </div>

          {/* Search / Input */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-xl blur opacity-10 group-focus-within:opacity-20 transition duration-500" />
            <div className="relative flex items-center bg-surface-container-low rounded-xl px-5 py-4 ghost-border gap-4">
              <span className="material-symbols-outlined text-primary" style={{ fontSize: 24 }}>restaurant</span>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Describe your meal (e.g. grilled salmon and quinoa)..."
                className="flex-1 bg-transparent border-none outline-none text-lg text-on-surface placeholder:text-on-surface-variant/50 font-medium"
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
              <button className="p-2 text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined" style={{ fontSize: 22 }}>mic</span>
              </button>
            </div>
          </div>

          {/* Mood selection */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Current Mood *</h2>
            <div className="flex flex-wrap gap-2">
              {MOODS.map(m => (
                <DataChip
                  key={m.label}
                  label={m.label}
                  icon={m.icon}
                  color={m.color}
                  active={selectedMood === m.label}
                  onClick={() => setSelectedMood(selectedMood === m.label ? null : m.label)}
                />
              ))}
            </div>
          </div>

          {/* Context tags */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Biological Context</h2>
            <div className="flex flex-wrap gap-2">
              {CONTEXTS.map(c => (
                <DataChip
                  key={c.label}
                  label={c.label}
                  icon={c.icon}
                  active={selectedContext.includes(c.label)}
                  onClick={() => toggleContext(c.label)}
                />
              ))}
            </div>
          </div>

          {/* Manual entry fallback */}
          <AnimatePresence>
            {status === 'error_manual' && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-5 rounded-xl bg-error/5 border border-error/20 space-y-4"
              >
                <p className="text-sm text-error font-bold">Enter macros manually:</p>
                <div className="grid grid-cols-2 gap-4">
                  {['calories', 'protein', 'carbs', 'fat'].map(field => (
                    <div key={field} className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">{field}</label>
                      <input
                        type="number"
                        value={manualMacros[field]}
                        onChange={e => setManual(prev => ({ ...prev, [field]: e.target.value }))}
                        placeholder={field === 'calories' ? 'kcal' : 'grams'}
                        className="h-10 px-3 rounded-lg bg-surface-container border border-outline-variant/30 text-sm text-on-surface outline-none focus:border-primary transition-colors"
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit button */}
          <Button
            onClick={handleSubmit}
            loading={status === 'submitting'}
            disabled={!input.trim()}
            fullWidth
          >
            {status === 'submitting' ? 'AI is parsing your meal…' : 'Log Meal with AI'}
          </Button>
        </section>

        {/* ── Right: Daily Budget ──────────────────────────────────────────── */}
        <aside className="space-y-5 hidden lg:block">
          <div className="bg-surface-container-low rounded-xl p-6 ghost-border">
            <h4 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-5">Daily Budget</h4>
            <div className="space-y-4">
              {[
                { label: 'Energy',  used: 0, goal: goals?.targetCalories || 2000, unit: 'kcal', color: 'bg-primary' },
                { label: 'Protein', used: 0, goal: goals?.targetProtein  || 150,  unit: 'g',    color: 'bg-secondary' },
              ].map(bar => (
                <div key={bar.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-on-surface-variant">{bar.label}</span>
                    <span className="text-on-surface">{bar.used} / {bar.goal} {bar.unit}</span>
                  </div>
                  <div className="h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className={`h-full ${bar.color} rounded-full`} style={{ width: `${Math.min((bar.used / bar.goal) * 100, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-xl p-5 flex flex-col items-center justify-center text-center gap-4 min-h-[180px]">
            <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: 40 }}>restaurant_menu</span>
            <p className="text-sm text-on-surface-variant leading-relaxed">Your logged meal will appear here after AI parsing.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
