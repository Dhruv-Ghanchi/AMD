// pages/Insights.jsx — Behavioral Intelligence  + AI Weekly Report
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getLatestWeeklyReport, getMealSuggestions } from '@services/ai.js';
import useAppStore from '@store/useAppStore.js';
import GlassCard from '@components/ui/GlassCard.jsx';
import Button from '@components/ui/Button.jsx';
import DataChip from '@components/ui/DataChip.jsx';

const INSIGHT_BORDER_COLORS = ['border-secondary', 'border-primary', 'border-outline'];
const INSIGHT_ICONS         = ['tips_and_updates', 'trending_up', 'history'];
const INSIGHT_LABELS        = ['MICRONUTRIENT TREND', 'PERFORMANCE SYNC', 'LONG-TERM PROJECTION'];

export default function Insights() {
  const { user, goals, selectedMood, setSelectedMood } = useAppStore();
  const [report,      setReport]      = useState(null);
  const [reportLoad,  setReportLoad]  = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestLoad, setSuggestLoad] = useState(false);
  const [suggestErr,  setSuggestErr]  = useState(false);

  // Load latest weekly report
  useEffect(() => {
    if (!user?.uid) return;
    getLatestWeeklyReport(user.uid).then(({ report: r }) => {
      setReport(r);
      setReportLoad(false);
    });
  }, [user?.uid]);

  async function handleGetSuggestions() {
    setSuggestLoad(true);
    setSuggestErr(false);
    const { suggestions: s, error } = await getMealSuggestions({
      mood:    selectedMood || 'neutral',
      context: [],
      goals,
    });
    setSuggestions(s);
    if (error) setSuggestErr(true);
    setSuggestLoad(false);
  }

  const MOODS = ['Energetic', 'Stressed', 'Tired', 'Happy', 'Post-Workout'];

  return (
    <div className="flex max-w-screen-2xl mx-auto">
      <main className="flex-1 p-6 md:p-10 space-y-10">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-primary font-mono text-xs tracking-widest uppercase mb-2 block">Analytical Engine v2</span>
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-on-surface">Intelligence.</h1>
            <p className="text-on-surface-variant mt-3 text-base max-w-xl leading-relaxed">
              Deep-neural correlation analysis across your physiological markers and nutritional intake.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="glass-card px-4 py-2 rounded-full flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-mono">LIVE SYNC</span>
            </div>
          </div>
        </header>

        {/* ── AI Suggestions ───────────────────────────────────────────────── */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black tracking-tighter">Meal Suggestions</h2>
          </div>

          {/* Mood selector */}
          <div className="flex flex-wrap gap-2">
            {MOODS.map(m => (
              <DataChip
                key={m} label={m}
                active={selectedMood === m}
                onClick={() => setSelectedMood(selectedMood === m ? null : m)}
              />
            ))}
          </div>

          <Button onClick={handleGetSuggestions} loading={suggestLoad} variant="secondary">
            <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            Get AI Meal Suggestions
          </Button>

          {suggestErr && (
            <p className="text-xs text-on-surface-variant">AI is busy. Showing fallback suggestions.</p>
          )}

          {suggestions.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
              {suggestions.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.35 }}
                  className="dual-glow rounded-2xl p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest font-mono">AI Suggestion {i + 1}</span>
                    <span className="text-xs text-on-surface-variant font-mono">{s.prepTime}</span>
                  </div>
                  <h3 className="font-bold text-on-surface">{s.name}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{s.description}</p>
                  <p className="text-primary font-mono font-bold text-sm">~{s.estimatedCalories} kcal</p>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* ── Weekly Report ─────────────────────────────────────────────────── */}
        <section className="space-y-4">
          <h2 className="text-xl font-black tracking-tighter">Weekly Behavioral Report</h2>

          {reportLoad ? (
            <div className="h-48 rounded-xl skeleton" />
          ) : !report ? (
            <GlassCard className="text-center py-12">
              <span className="material-symbols-outlined text-on-surface-variant block mb-3" style={{ fontSize: 40 }}>assessment</span>
              <p className="font-bold text-on-surface">Report unavailable this week.</p>
              <p className="text-sm text-on-surface-variant mt-1">Log at least 3 meals to generate your first AI behavioral analysis.</p>
            </GlassCard>
          ) : (
            <div className="space-y-6">
              {/* Summary card */}
              <div className="lg:col-span-8 relative overflow-hidden rounded-full bg-surface-container-low p-8 border border-outline-variant/10">
                <div className="absolute -right-20 -top-20 w-80 h-80 bg-primary/20 blur-[100px] rounded-full" />
                <div className="relative z-10">
                  <h3 className="text-lg font-bold text-primary mb-2">Metabolic Efficiency</h3>
                  <p className="text-sm text-on-surface-variant max-w-lg leading-relaxed">{report.summary}</p>
                  <div className="mt-8 flex items-baseline gap-2 justify-end">
                    <span className="text-7xl font-black tracking-tighter text-on-surface leading-none">{report.mealsCount}</span>
                    <span className="text-xl font-bold text-on-surface-variant/40">meals</span>
                  </div>
                </div>
              </div>

              {/* Insights feed */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(report.insights || []).slice(0, 3).map((insight, i) => (
                  <GlassCard key={i} className={`border-l-4 ${INSIGHT_BORDER_COLORS[i] || 'border-outline'}`} animate={false}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: i === 0 ? '#d2bbff' : i === 1 ? '#43ed9e' : '#859588' }}>{INSIGHT_ICONS[i]}</span>
                      <span className="text-[10px] font-mono text-on-surface-variant">{INSIGHT_LABELS[i]}</span>
                    </div>
                    <p className="text-sm font-medium text-on-surface leading-relaxed">{insight}</p>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
