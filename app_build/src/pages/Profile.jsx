// pages/Profile.jsx — User settings, bio metrics, and data privacy
import { useState } from 'react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@services/firebase.js';
import { logoutUser } from '@services/auth.js';
import useAppStore from '@store/useAppStore.js';
import Button from '@components/ui/Button.jsx';
import GlassCard from '@components/ui/GlassCard.jsx';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const INTEGRATIONS = [
  { name: 'Apple Health',  subtitle: 'Vitals, Steps, Sleep',   icon: 'favorite',      color: 'text-error' },
  { name: 'Oura Ring',     subtitle: 'Readiness, HRV',         icon: 'adjust',        color: 'text-secondary' },
  { name: 'Whoop',         subtitle: 'Strain, Recovery',       icon: 'bolt',          color: 'text-on-surface' },
];

export default function Profile() {
  const navigate = useNavigate();
  const { user, profile, goals, setGoals, clearAuth } = useAppStore();
  const [saving,    setSaving]    = useState(false);
  const [logging,   setLogging]   = useState(false);
  const [targetCal, setTargetCal] = useState(String(goals?.targetCalories || 2000));
  const [targetPro, setTargetPro] = useState(String(goals?.targetProtein  || 150));

  async function handleSaveGoals() {
    if (!user?.uid) return;
    setSaving(true);
    try {
      const newGoals = {
        ...goals,
        targetCalories: parseInt(targetCal) || 2000,
        targetProtein:  parseInt(targetPro) || 150,
      };
      await updateDoc(doc(db, 'users', user.uid), { goals: newGoals, updatedAt: serverTimestamp() });
      setGoals(newGoals);
      toast.success('Goals updated.');
    } catch {
      toast.error('Failed to update goals.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setLogging(true);
    await logoutUser();
    clearAuth();
    navigate('/onboarding', { replace: true });
  }

  const bio = [
    { label: 'Logging Since', value: profile?.createdAt ? new Date(profile.createdAt.toDate?.() || profile.createdAt).getFullYear() : '—' },
    { label: 'Primary Goal',  value: (goals?.primary || 'wellness').replace('_', ' ') },
    { label: 'Daily Target',  value: `${goals?.targetCalories || 2000} kcal` },
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 md:px-12 py-8 space-y-12">

      {/* ── Hero Profile ─────────────────────────────────────────────────── */}
      <section className="grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 flex flex-col items-center md:items-start">
          <div className="relative mb-5">
            <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-primary to-secondary/30">
              <div className="w-full h-full rounded-full bg-surface-container-high flex items-center justify-center border-4 border-background">
                <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: 48, fontVariationSettings: "'FILL' 1" }}>person</span>
              </div>
            </div>
            <div className="absolute bottom-1 right-0 w-5 h-5 bg-primary border-4 border-background rounded-full" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-on-surface">{profile?.name || user?.displayName || 'User'}</h1>
          <p className="text-on-surface-variant text-sm flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Biological Identity Verified
          </p>
          <p className="text-xs text-on-surface-variant/60 mt-1">{user?.email}</p>
        </div>

        {/* Bio Stats */}
        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {bio.map(stat => (
            <div key={stat.label} className="ghost-border bg-surface-container-high rounded-xl p-5 relative overflow-hidden group">
              <p className="text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-widest mb-2">{stat.label}</p>
              <div className="text-2xl font-black tracking-tight text-on-surface capitalize">{stat.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Goal Calibration ─────────────────────────────────────────────── */}
      <section>
        <h2 className="text-xl font-black tracking-tight mb-6">Goal Calibration</h2>
        <GlassCard className="space-y-4" animate={false}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Daily Calories (kcal)</label>
              <input
                type="number"
                value={targetCal}
                onChange={e => setTargetCal(e.target.value)}
                className="h-11 px-4 rounded-lg bg-surface-container border border-outline-variant/30 text-on-surface outline-none focus:border-primary transition-colors text-sm"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Protein Target (g)</label>
              <input
                type="number"
                value={targetPro}
                onChange={e => setTargetPro(e.target.value)}
                className="h-11 px-4 rounded-lg bg-surface-container border border-outline-variant/30 text-on-surface outline-none focus:border-primary transition-colors text-sm"
              />
            </div>
          </div>
          <Button onClick={handleSaveGoals} loading={saving} variant="secondary">Save Goals</Button>
        </GlassCard>
      </section>

      {/* ── Ecosystem Integrations ────────────────────────────────────────── */}
      <section>
        <h2 className="text-xl font-black tracking-tight mb-6">Ecosystem Integrity</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INTEGRATIONS.map((integ, i) => (
            <div key={integ.name} className="glass-card rounded-xl p-5 ghost-border flex flex-col justify-between min-h-[140px]">
              <div className="flex justify-between items-start">
                <div className={`w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center ${integ.color}`}>
                  <span className="material-symbols-outlined" style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}>{integ.icon}</span>
                </div>
                {/* Toggle switch */}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked={i < 2} className="sr-only peer" />
                  <div className="w-10 h-5 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-on-surface-variant after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary/40 peer-checked:after:bg-primary" />
                </label>
              </div>
              <div>
                <h3 className="font-bold text-on-surface text-sm">{integ.name}</h3>
                <p className="text-xs text-on-surface-variant">{integ.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Security ──────────────────────────────────────────────────────── */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="bg-surface-container rounded-2xl p-6 ghost-border">
          <h3 className="text-base font-bold mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 18 }}>security</span>
            Data Privacy Protocol
          </h3>
          <p className="text-on-surface-variant text-sm leading-relaxed mb-4">
            Your biological data is encrypted using end-to-end protocols. NutriSense AI never sells your biometric profile.
          </p>
          <button className="text-primary text-sm font-bold flex items-center gap-1 hover:gap-2 transition-all">
            Audit Access Logs <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
          </button>
        </div>

        <div className="bg-surface-container rounded-2xl p-6 ghost-border">
          <h3 className="text-base font-bold mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary" style={{ fontSize: 18 }}>psychology</span>
            AI Optimization Tuning
          </h3>
          <p className="text-on-surface-variant text-sm leading-relaxed mb-4">
            Adjust the aggressiveness of nutritional recommendations based on your current performance goals.
          </p>
          <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div className="h-full w-[70%] bg-gradient-to-r from-primary/50 to-primary rounded-full" />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[10px] text-on-surface-variant uppercase font-bold">Maintenance</span>
            <span className="text-[10px] text-primary uppercase font-bold">High Performance</span>
          </div>
        </div>
      </section>

      {/* ── Logout ────────────────────────────────────────────────────────── */}
      <div className="pt-2">
        <Button variant="danger" onClick={handleLogout} loading={logging}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>logout</span>
          Sign Out
        </Button>
      </div>
    </div>
  );
}
