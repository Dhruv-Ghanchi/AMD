// store/useAppStore.js — Zustand global state
// Only stores: user config, UI preferences, transient UI state.
// Server data (meals, reports) is managed via Firestore onSnapshot listeners.

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useAppStore = create(
  persist(
    (set) => ({
      // ─── Auth ─────────────────────────────────────────────────────────────
      user:    null,
      profile: null,
      setUser:    (user)    => set({ user }),
      setProfile: (profile) => set({ profile }),
      clearAuth:  ()        => set({ user: null, profile: null }),

      // ─── Onboarding ───────────────────────────────────────────────────────
      onboardingStep: 0,
      setOnboardingStep: (step) => set({ onboardingStep: step }),

      // ─── Meal Log Modal ───────────────────────────────────────────────────
      logModalOpen:  false,
      selectedMood:  null,
      selectedContext: [],
      setLogModalOpen:    (open)    => set({ logModalOpen: open }),
      setSelectedMood:    (mood)    => set({ selectedMood: mood }),
      setSelectedContext: (context) => set({ selectedContext: context }),
      resetLogModal: () => set({ logModalOpen: false, selectedMood: null, selectedContext: [] }),

      // ─── User Goals (persisted, loaded from Firestore on login) ───────────
      goals: { primary: 'general_wellness', targetCalories: 2000, targetProtein: 150 },
      setGoals: (goals) => set({ goals }),

      // ─── Offline Queue ────────────────────────────────────────────────────
      offlineQueue: [],
      isOffline:    false,
      addToOfflineQueue: (entry) =>
        set((state) => ({ offlineQueue: [...state.offlineQueue, entry] })),
      clearOfflineQueue: () => set({ offlineQueue: [] }),
      setIsOffline: (offline) => set({ isOffline: offline }),
    }),
    {
      name:    'nutrisense-app-store',
      storage: createJSONStorage(() => localStorage),
      // Only persist user-preference fields, not transient UI state
      partialize: (state) => ({
        profile:         state.profile,
        goals:           state.goals,
        offlineQueue:    state.offlineQueue,
      }),
    }
  )
);

export default useAppStore;
