// pages/Home.jsx — Main Dashboard (Biological Overview)
import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { subscribeToTodayMeals, computeDailyMacros } from '@services/meals.js';
import { computeStreak, isStreakMilestone } from '@services/streaks.js';
import useAppStore from '@store/useAppStore.js';
import MacroWidget from '@components/features/MacroWidget.jsx';
import MealCard from '@components/features/MealCard.jsx';
import GlassCard from '@components/ui/GlassCard.jsx';
import confetti from 'canvas-confetti';

const SKELETON = () => (
  <div className="space-y-4">
    {[1, 2, 3].map(i => (
      <div key={i} className="h-16 rounded-2xl skeleton" />
    ))}
  </div>
);

export default function Home() {
  const { user, profile, goals, setLogModalOpen } = useAppStore();
  const [meals,   setMeals]   = useState([]);
  const [macros,  setMacros]  = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  const [streak,  setStreak]  = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = profile?.name?.split(' ')[0] || 'there';

  useEffect(() => {
    if (!user?.uid) return;

    const unsub = subscribeToTodayMeals(user.uid, ({ meals: m, error: e }) => {
      if (e) { setError(e); setLoading(false); return; }
      setMeals(m);
      const computed = computeDailyMacros(m);
      setMacros(computed);
      const s = computeStreak(m);
      if (isStreakMilestone(s) && s !== streak) {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#43ed9e', '#d2bbff', '#31e193'] });
      }
      setStreak(s);
      setLoading(false);
    });

    return unsub;
  }, [user?.uid]);

  const calorieGoal = goals?.targetCalories || 2000;
  const caloriePct  = Math.min((macros.calories / calorieGoal) * 100, 100);

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">

      {/* ── Error Banner ───────────────────────────────────────────────────── */}
      {error && (
        <div className="p-4 rounded-xl bg-error/10 border border-error/30 text-error text-sm flex items-center gap-3">
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>error</span>
          Failed to load meals. Please refresh.
        </div>
      )}

      {/* ── Greeting ──────────────────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h2 className="text-2xl font-black tracking-tighter text-on-surface">
          {greeting}, <span className="text-primary">{firstName}</span>.
        </h2>
        <p className="text-sm text-on-surface-variant mt-1">
          {macros.calories === 0 ? "Log your first meal to start tracking." : `${macros.calories} kcal consumed today.`}
        </p>
      </motion.div>

      {/* ── Hero: Macro Rings + Streak ────────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Macro Rings */}
        <GlassCard className="lg:col-span-8 flex items-center justify-center py-6">
          {loading ? (
            <div className="flex gap-12">
              {[1, 2, 3].map(i => <div key={i} className="w-40 h-40 rounded-full skeleton" />)}
            </div>
          ) : (
            <MacroWidget macros={macros} goals={goals} />
          )}
        </GlassCard>

        {/* Streak + Bio Scores */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <GlassCard className={`flex items-center gap-4 ${streak > 0 ? 'emerald-glow' : ''}`} animate={false}>
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-primary" style={{ fontSize: 24, fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
            </div>
            <div>
              <h3 className="font-bold text-on-surface">{streak > 0 ? `${streak}-Day Green Streak` : 'Start Your Streak'}</h3>
              <p className="text-xs text-on-surface-variant">{streak > 0 ? 'Perfect macro balance maintained' : 'Log a meal to begin'}</p>
            </div>
          </GlassCard>

          <GlassCard className="flex flex-col gap-4" animate={false}>
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-on-surface">Biological Intel</h3>
              <span className="material-symbols-outlined text-primary" style={{ fontSize: 20 }}>analytics</span>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Calorie Goal', value: caloriePct, color: 'bg-primary' },
                { label: 'Protein Target', value: Math.min(((macros.protein / (goals?.targetProtein || 150)) * 100), 100), color: 'bg-secondary' },
              ].map(bar => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                    <span>{bar.label}</span>
                    <span className={bar.color.replace('bg-', 'text-')}>{Math.round(bar.value)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full ${bar.color} rounded-full`}
                      initial={{ width: 0 }}
                      animate={{ width: `${bar.value}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </section>

      {/* ── AI Insight Banner ─────────────────────────────────────────────── */}
      <div className="dual-glow rounded-4xl p-8 relative overflow-hidden flex flex-col justify-end min-h-[200px]">
        <div className="absolute top-4 right-6">
          <span className="px-3 py-1 bg-primary/20 text-primary text-[10px] font-bold rounded-full uppercase tracking-widest">AI Analysis</span>
        </div>
        <div className="relative z-10 space-y-3">
          <h2 className="text-2xl md:text-3xl font-black tracking-tighter leading-tight text-on-surface">
            {macros.protein > 0
              ? `You're ${Math.round((macros.protein / (goals?.targetProtein || 150)) * 100)}% toward your protein goal.`
              : 'Your metabolic window is open. Log your first meal.'}
          </h2>
          <p className="text-on-surface-variant max-w-lg text-sm leading-relaxed">
            Based on your current intake and goals, NutriSense AI continuously adjusts your nutritional recommendations.
          </p>
          <button
            onClick={() => setLogModalOpen(true)}
            className="mt-2 px-6 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-sm transition-transform active:scale-95 hover:brightness-110"
          >
            Log a Meal
          </button>
        </div>
        <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-primary/20 rounded-full blur-[80px]" />
        <div className="absolute top-0 -left-16 w-48 h-48 bg-secondary/10 rounded-full blur-[60px]" />
      </div>

      {/* ── Recent Meal Logs ───────────────────────────────────────────────── */}
      <GlassCard>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-black tracking-tighter text-on-surface">Biological Log</h3>
          <button className="flex items-center gap-1 text-primary font-bold text-sm hover:gap-2 transition-all">
            View All <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
          </button>
        </div>

        {loading ? <SKELETON /> : meals.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: 48 }}>restaurant</span>
            <div>
              <p className="font-bold text-on-surface">No meals logged yet today</p>
              <p className="text-sm text-on-surface-variant mt-1">Tap the + button to add your first meal</p>
            </div>
            <button onClick={() => setLogModalOpen(true)} className="mt-2 px-6 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-sm">
              Log First Meal
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {meals.slice(0, 5).map((meal, i) => (
              <MealCard key={meal.id} meal={meal} index={i} />
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
