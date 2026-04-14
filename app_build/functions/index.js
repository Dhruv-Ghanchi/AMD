// functions/index.js — NutriSense AI Cloud Functions
// ALL Gemini API calls happen here. NEVER on the frontend client.

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { GoogleGenerativeAI } from '@google/generative-ai';

initializeApp();
const db = getFirestore();
const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 1: parseMeal
// Parses free-text meal input using Gemini Flash and saves to Firestore.
// ─────────────────────────────────────────────────────────────────────────────
export const parseMeal = onCall(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 30 },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { rawInput, mood, context } = request.data;
    const userId = request.auth.uid;

    if (!rawInput || typeof rawInput !== 'string' || rawInput.trim().length === 0) {
      throw new HttpsError('invalid-argument', 'rawInput must be a non-empty string.');
    }

    // === EXACT PROMPT TEMPLATE (DO NOT MODIFY) ===
    const prompt = `You are a nutrition database API. Parse the user's food description and return ONLY valid JSON.
No explanations, no markdown, no extra text. Just valid JSON.

User input: "${rawInput.trim()}"

Return this exact schema:
{
  "mealName": "string",
  "nutrients": {
    "calories": number,
    "protein": number,
    "carbs": number,
    "fat": number
  }
}

All nutrient values are in grams (except calories which is kcal).
If you cannot parse the input, return: { "error": "unparseable" }`;

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY.value());
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    let parsed;
    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 512, temperature: 0.1 },
      });
      const text = result.response.text().trim();
      // Strip markdown code fences if present
      const cleanText = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      parsed = JSON.parse(cleanText);
    } catch {
      throw new HttpsError('internal', 'ai_error');
    }

    if (parsed.error) {
      throw new HttpsError('invalid-argument', 'parse_failed');
    }

    // === STRICT VALIDATION ===
    const n = parsed.nutrients;
    if (
      typeof parsed.mealName !== 'string' || parsed.mealName.trim().length === 0 ||
      typeof n?.calories !== 'number' || n.calories <= 0 || n.calories >= 5000 ||
      typeof n?.protein !== 'number'  || n.protein < 0 ||
      typeof n?.carbs   !== 'number'  || n.carbs < 0 ||
      typeof n?.fat     !== 'number'  || n.fat < 0
    ) {
      throw new HttpsError('internal', 'parse_failed');
    }

    // === SAVE TO FIRESTORE ===
    const mealRef = db.collection('users').doc(userId).collection('meals').doc();
    await mealRef.set({
      mealId:    mealRef.id,
      userId,
      rawInput:  rawInput.trim(),
      mealName:  parsed.mealName,
      nutrients: {
        calories: Math.round(n.calories),
        protein:  Math.round(n.protein),
        carbs:    Math.round(n.carbs),
        fat:      Math.round(n.fat),
      },
      mood:      mood || null,
      context:   context || [],
      timestamp: FieldValue.serverTimestamp(),
    });

    return { success: true, mealId: mealRef.id };
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 2: getMealSuggestions
// Returns 3 personalized meal suggestions from Gemini based on mood/context.
// ─────────────────────────────────────────────────────────────────────────────
export const getMealSuggestions = onCall(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 30 },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { mood, context, goals } = request.data;
    const userId = request.auth.uid;

    // Fetch last 5 meals for personalization context
    const mealsSnap = await db
      .collection('users').doc(userId).collection('meals')
      .orderBy('timestamp', 'desc').limit(5).get();

    const recentMeals = mealsSnap.docs.map(d => d.data().mealName).join(', ');

    const prompt = `You are a personalized nutrition coach. Suggest 3 healthy meals for the user.
Return ONLY a valid JSON array with exactly 3 items. No explanations, no markdown.

Context:
- Current mood: ${mood || 'neutral'}
- Current situation: ${Array.isArray(context) ? context.join(', ') : 'not specified'}
- Health goal: ${goals?.primary || 'general wellness'}
- Recent meals (avoid repeats): ${recentMeals || 'none on record'}

Return this exact schema:
[
  { "name": "string", "description": "string (max 120 chars)", "estimatedCalories": number, "prepTime": "string" },
  { "name": "string", "description": "string (max 120 chars)", "estimatedCalories": number, "prepTime": "string" },
  { "name": "string", "description": "string (max 120 chars)", "estimatedCalories": number, "prepTime": "string" }
]`;

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY.value());
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const FALLBACK_SUGGESTIONS = [
      { name: 'Grilled Chicken & Quinoa',   description: 'High-protein lean meal with complex carbs.',         estimatedCalories: 480, prepTime: '20 min' },
      { name: 'Salmon & Steamed Broccoli',  description: 'Omega-3 rich meal with anti-inflammatory greens.',   estimatedCalories: 390, prepTime: '15 min' },
      { name: 'Greek Salad with Chickpeas', description: 'Mediterranean fiber-rich bowl with healthy fats.',   estimatedCalories: 320, prepTime: '5 min'  },
    ];

    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
      });
      const text = result.response.text().trim();
      const cleanText = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const suggestions = JSON.parse(cleanText);

      if (!Array.isArray(suggestions) || suggestions.length === 0) {
        return { suggestions: FALLBACK_SUGGESTIONS };
      }

      // Pad if fewer than 3 returned
      while (suggestions.length < 3) {
        suggestions.push(FALLBACK_SUGGESTIONS[suggestions.length]);
      }

      return { suggestions: suggestions.slice(0, 3) };
    } catch {
      return { suggestions: FALLBACK_SUGGESTIONS };
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 3: generateWeeklyReport (Scheduled — every Sunday 23:55 UTC)
// Analyzes 7 days of meal/mood data per user and writes an AI report.
// ─────────────────────────────────────────────────────────────────────────────
export const generateWeeklyReport = onSchedule(
  { schedule: '55 23 * * 0', secrets: [GEMINI_API_KEY], timeoutSeconds: 540, memory: '512MiB' },
  async () => {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY.value());
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const usersSnap = await db.collection('users').get();

    const reportPromises = usersSnap.docs.map(async (userDoc) => {
      const userId = userDoc.id;
      try {
        const mealsSnap = await db
          .collection('users').doc(userId).collection('meals')
          .where('timestamp', '>=', oneWeekAgo)
          .orderBy('timestamp', 'desc')
          .get();

        if (mealsSnap.size < 3) return; // insufficient data

        const meals = mealsSnap.docs.map(d => d.data());

        // Aggregate stats
        const totalCalories = meals.reduce((s, m) => s + (m.nutrients?.calories || 0), 0);
        const avgCalories   = Math.round(totalCalories / meals.length);
        const moodFrequency = {};
        meals.forEach(m => { if (m.mood) moodFrequency[m.mood] = (moodFrequency[m.mood] || 0) + 1; });
        const topMood = Object.entries(moodFrequency).sort((a, b) => b[1] - a[1])[0]?.[0] || 'varied';
        const mealNames = meals.map(m => m.mealName).slice(0, 10).join(', ');

        const prompt = `You are a behavioral nutrition analyst. Based on this week's data, write a concise, empathetic report.
Return ONLY valid JSON. No markdown.

Data:
- Meals logged: ${meals.length}
- Average daily calories: ${avgCalories} kcal
- Most common mood when eating: "${topMood}"
- Recent meals: ${mealNames}

Return: { "summary": "2-sentence overview string", "insights": ["string", "string", "string"] }
Each insight must directly link a mood or context to a food behavior pattern.`;

        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 2048, temperature: 0.5 },
        });
        const text = result.response.text().trim();
        const cleanText = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const report = JSON.parse(cleanText);

        const weekStart = oneWeekAgo.toISOString().split('T')[0];
        await db.collection('users').doc(userId).collection('weekly_reports').doc(weekStart).set({
          userId,
          weekStartDate: weekStart,
          summary:    report.summary || '',
          insights:   Array.isArray(report.insights) ? report.insights : [],
          mealsCount: meals.length,
          avgCalories,
          topMood,
          createdAt: FieldValue.serverTimestamp(),
        });
      } catch {
        // Silent fail for individual user — do not crash batch
      }
    });

    await Promise.all(reportPromises);
  }
);
