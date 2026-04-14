// services/ai.js — All Gemini API calls via Cloud Run REST API
// No Gemini API key is ever stored in this file.
// All AI calls route through the Cloud Run server (VITE_API_BASE_URL).

import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db, auth } from './firebase.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const TIMEOUT_MS = 10000;

// ─── Get fresh Firebase ID token for auth ────────────────────────────────────
async function getIdToken() {
  const user = auth.currentUser;
  if (!user) throw new Error('unauthenticated');
  return user.getIdToken();
}

// ─── Fetch with timeout + auto-retry ─────────────────────────────────────────
async function apiFetch(endpoint, body, attempt = 0) {
  const controller = new AbortController();
  const timeoutId  = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const token = await getIdToken();
    const res   = await fetch(`${API_BASE}${endpoint}`, {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body:   JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `http_${res.status}`);
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timeoutId);
    if (attempt < 1 && err.name !== 'AbortError') {
      await new Promise(r => setTimeout(r, 2000));
      return apiFetch(endpoint, body, attempt + 1);
    }
    throw err;
  }
}

/**
 * Parse free-text meal input using Gemini via Cloud Run API.
 * @param {{ rawInput, mood, context }} params
 * @returns {{ success, mealId, error }}
 */
export async function parseMeal({ rawInput, mood, context }) {
  try {
    const data = await apiFetch('/api/parse-meal', { rawInput, mood, context });
    return { success: true, mealId: data.mealId, error: null };
  } catch (err) {
    const msg = err.message || '';
    if (msg === 'parse_failed')                    return { success: false, error: 'parse_failed' };
    if (msg.includes('abort') || msg === 'timeout') return { success: false, error: 'timeout' };
    return { success: false, error: 'ai_error' };
  }
}

/**
 * Get 3 AI meal suggestions from Gemini via Cloud Run API.
 * Falls back to hardcoded suggestions on any error.
 * @param {{ mood, context, goals }} params
 * @returns {{ suggestions, error }}
 */
export async function getMealSuggestions({ mood, context, goals }) {
  const FALLBACK = [
    { name: 'Grilled Chicken & Quinoa',   description: 'High-protein lean meal with complex carbs.',       estimatedCalories: 480, prepTime: '20 min' },
    { name: 'Salmon & Steamed Broccoli',  description: 'Omega-3 rich with anti-inflammatory greens.',       estimatedCalories: 390, prepTime: '15 min' },
    { name: 'Greek Salad with Chickpeas', description: 'Mediterranean fiber-rich bowl with healthy fats.',  estimatedCalories: 320, prepTime: '5 min'  },
  ];

  try {
    const data = await apiFetch('/api/meal-suggestions', { mood, context, goals });
    return { suggestions: data.suggestions || FALLBACK, error: null };
  } catch (err) {
    return {
      suggestions: FALLBACK,
      error: err.name === 'AbortError' ? 'timeout' : 'ai_error',
    };
  }
}

/**
 * Fetch the latest weekly report for a user from Firestore.
 * Written by Cloud Run cron, read directly from Firestore here.
 * @param {string} userId
 * @returns {{ report, error }}
 */
export async function getLatestWeeklyReport(userId) {
  try {
    const q = query(
      collection(db, 'users', userId, 'weekly_reports'),
      orderBy('createdAt', 'desc'),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return { report: null, error: null };
    return { report: { id: snap.docs[0].id, ...snap.docs[0].data() }, error: null };
  } catch (err) {
    return { report: null, error: err.message };
  }
}
