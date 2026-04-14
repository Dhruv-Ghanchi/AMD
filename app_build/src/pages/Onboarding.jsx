// pages/Onboarding.jsx — 3-step onboarding flow
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@services/firebase.js';
import useAppStore from '@store/useAppStore.js';
import Button from '@components/ui/Button.jsx';
import Input from '@components/ui/Input.jsx';
import toast from 'react-hot-toast';

const GOALS = [
  { id: 'weight_loss',    label: 'Weight Loss',          icon: 'monitor_weight', desc: 'Metabolic optimization focused on fat reduction.' },
  { id: 'muscle_gain',    label: 'Muscle Gain',           icon: 'fitness_center', desc: 'Hypertrophy-centric fueling with caloric surplus.' },
  { id: 'longevity',      label: 'Longevity',             icon: 'hourglass_empty',desc: 'Anti-inflammatory protocols for biological span.' },
  { id: 'cognitive',      label: 'Cognitive Performance', icon: 'psychology',     desc: 'Nootropic nutrition for neurotransmitter synthesis.' },
];

const RESTRICTIONS = ['Vegan', 'Vegetarian', 'Keto', 'Gluten-Free', 'Dairy-Free', 'Nut-Free'];

const SLIDE_VARIANTS = {
  enter:  (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:   (dir) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
};

export default function Onboarding() {
  const navigate   = useNavigate();
  const { user, setProfile, setGoals } = useAppStore();
  const [step, setStep]       = useState(0);
  const [dir,  setDir]        = useState(1);
  const [saving, setSaving]   = useState(false);

  // Step 1: Goal
  const [selectedGoal, setSelectedGoal]         = useState('');
  // Step 2: Restrictions
  const [selectedRestrictions, setRestrictions] = useState([]);
  // Step 3: Metrics
  const [name,   setName]   = useState('');
  const [weight, setWeight] = useState('');
  const [calories, setCals] = useState('2000');

  function goNext() { setDir(1);  setStep(s => Math.min(s + 1, 2)); }
  function goBack() { setDir(-1); setStep(s => Math.max(s - 1, 0)); }

  function toggleRestriction(r) {
    setRestrictions(prev =>
      prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]
    );
  }

  async function handleFinish() {
    if (!name.trim()) { toast.error('Please enter your name.'); return; }
    setSaving(true);
    try {
      const goals = {
        primary:        selectedGoal || 'general_wellness',
        targetCalories: parseInt(calories) || 2000,
        targetProtein:  Math.round((parseInt(calories) || 2000) * 0.3 / 4),
      };
      await updateDoc(doc(db, 'users', user.uid), {
        name,
        goals,
        dietaryRestrictions: selectedRestrictions,
        onboardingComplete:  true,
        updatedAt:           serverTimestamp(),
      });
      setGoals(goals);
      setProfile(prev => ({ ...prev, name, goals, onboardingComplete: true }));
      navigate('/home', { replace: true });
    } catch {
      toast.error('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const steps = [
    // ── STEP 0: Goal Selection ────────────────────────────────────────────────
    <motion.div key="step0" className="flex flex-col gap-8">
      <div className="max-w-xl">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter leading-tight text-on-surface mb-4">
          Define your <span className="text-primary">biological</span> trajectory.
        </h1>
        <p className="text-lg text-on-surface-variant leading-relaxed">
          Precision nutrition begins with intent. Select your primary objective.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {GOALS.map(goal => (
          <button
            key={goal.id}
            onClick={() => setSelectedGoal(goal.id)}
            className={`
              p-6 rounded-xl text-left ghost-border transition-all duration-300 relative overflow-hidden group
              ${selectedGoal === goal.id
                ? 'bg-primary/10 border border-primary shadow-[0_0_40px_-15px_rgba(67,237,158,0.3)]'
                : 'glass-card hover:border-primary/50'
              }
            `}
          >
            <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined" style={{ fontSize: 56 }}>{goal.icon}</span>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 border border-outline-variant ${selectedGoal === goal.id ? 'bg-primary' : 'bg-surface-container-highest'}`}>
              <span className={`material-symbols-outlined ${selectedGoal === goal.id ? 'text-on-primary' : 'text-primary'}`}>{goal.icon}</span>
            </div>
            <h3 className={`text-lg font-bold mb-1 ${selectedGoal === goal.id ? 'text-primary' : 'text-on-surface'}`}>{goal.label}</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">{goal.desc}</p>
            {selectedGoal === goal.id && (
              <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-primary tracking-widest uppercase">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                Selected Objective
              </div>
            )}
          </button>
        ))}
      </div>
      <Button onClick={goNext} disabled={!selectedGoal} fullWidth>Continue Protocol <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span></Button>
    </motion.div>,

    // ── STEP 1: Dietary Restrictions ──────────────────────────────────────────
    <motion.div key="step1" className="flex flex-col gap-8 max-w-lg">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-3">
          Configure your <span className="text-primary">dietary protocol.</span>
        </h1>
        <p className="text-on-surface-variant">Select all dietary restrictions that apply. Skip if none.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {RESTRICTIONS.map(r => (
          <button
            key={r}
            onClick={() => toggleRestriction(r)}
            className={`
              px-5 py-2.5 rounded-full border text-sm font-medium transition-all duration-200
              ${selectedRestrictions.includes(r)
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary/40 hover:text-on-surface'
              }
            `}
          >
            {r}
          </button>
        ))}
      </div>
      <div className="flex gap-4">
        <Button variant="secondary" onClick={goBack}>Back</Button>
        <Button onClick={goNext} fullWidth>Continue</Button>
      </div>
    </motion.div>,

    // ── STEP 2: Metrics ───────────────────────────────────────────────────────
    <motion.div key="step2" className="flex flex-col gap-6 max-w-lg">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-3">
          Calibrate your <span className="text-primary">baseline.</span>
        </h1>
        <p className="text-on-surface-variant">We use this data to set your personalized macro targets.</p>
      </div>
      <Input id="name" label="Your Name" icon="person" placeholder="e.g. Alex Chen" value={name} onChange={e => setName(e.target.value)} />
      <Input id="weight" label="Current Weight (kg)" icon="monitor_weight" type="number" placeholder="e.g. 72" value={weight} onChange={e => setWeight(e.target.value)} />
      <Input id="calories" label="Daily Calorie Target (kcal)" icon="local_fire_department" type="number" placeholder="e.g. 2000" value={calories} onChange={e => setCals(e.target.value)} />
      <div className="flex gap-4 mt-2">
        <Button variant="secondary" onClick={goBack}>Back</Button>
        <Button onClick={handleFinish} loading={saving} fullWidth>Launch NutriSense AI <span className="material-symbols-outlined" style={{ fontSize: 18 }}>rocket_launch</span></Button>
      </div>
    </motion.div>,
  ];

  const progressPct = ((step + 1) / 3) * 100;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient bg glow */}
      <div className="fixed -top-32 -left-32 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed inset-0" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(210,187,255,0.05) 0%, transparent 70%)' }} />

      {/* Header */}
      <header className="relative z-10 px-8 py-8 max-w-5xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>genetics</span>
          </div>
          <span className="text-lg font-black tracking-tighter text-on-surface">NutriSense AI</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="h-1 w-32 bg-surface-container-high rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <span className="text-xs font-mono text-on-surface-variant uppercase tracking-widest">
            Step {String(step + 1).padStart(2, '0')} / 03
          </span>
        </div>
      </header>

      {/* Animated step content */}
      <main className="relative z-10 max-w-5xl mx-auto px-8 py-10 overflow-hidden">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            variants={SLIDE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: 'easeInOut' }}
          >
            {steps[step]}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Large decorative "AI" text */}
      <div className="fixed bottom-0 right-0 p-10 opacity-[0.03] pointer-events-none select-none">
        <span className="text-[18rem] font-black tracking-tighter">AI</span>
      </div>
    </div>
  );
}
