// server/index.js — Express.js API server for Cloud Run
// Replaces Firebase Cloud Functions. ALL Gemini calls happen here.

import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const app  = express();
const PORT = process.env.PORT || 8080;

// ─── Firebase Admin Init ──────────────────────────────────────────────────────
// On Cloud Run, uses Application Default Credentials automatically.
// No service account JSON file needed when deployed with proper IAM.
initializeApp();
const db = getFirestore();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(cors({
  origin: [
    /\.github\.io$/,          // All GitHub Pages domains
    'http://localhost:3000',   // Local dev
    'http://localhost:5173',   // Vite dev server
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Auth Middleware ──────────────────────────────────────────────────────────
// Validates Firebase ID token passed in Authorization header.
import { getAuth } from 'firebase-admin/auth';

async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!idToken) {
    return res.status(401).json({ error: 'unauthenticated' });
  }

  try {
    const decoded = await getAuth().verifyIdToken(idToken);
    req.uid = decoded.uid;
    next();
  } catch {
    return res.status(401).json({ error: 'invalid_token' });
  }
}

// ─── Gemini Client ────────────────────────────────────────────────────────────
// GEMINI_API_KEY is injected as a Cloud Run Secret environment variable.
function getGemini(model = 'gemini-1.5-flash') {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model });
}

function stripMarkdown(text) {
  return text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
}

// ─── POST /api/parse-meal ─────────────────────────────────────────────────────
app.post('/api/parse-meal', requireAuth, async (req, res) => {
  const { rawInput, mood, context } = req.body;
  const userId = req.uid;

  if (!rawInput || typeof rawInput !== 'string' || !rawInput.trim()) {
    return res.status(400).json({ error: 'invalid_argument' });
  }

  // === EXACT PROMPT TEMPLATE from ARCHITECTURE.md §4.1 ===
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

  try {
    const model  = getGemini('gemini-1.5-flash');
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: 512, temperature: 0.1 },
    });

    const parsed = JSON.parse(stripMarkdown(result.response.text()));

    if (parsed.error) return res.status(422).json({ error: 'parse_failed' });

    const n = parsed.nutrients;
    if (
      typeof parsed.mealName !== 'string' || !parsed.mealName.trim() ||
      typeof n?.calories !== 'number' || n.calories <= 0 || n.calories >= 5000 ||
      typeof n?.protein !== 'number'  || n.protein < 0 ||
      typeof n?.carbs   !== 'number'  || n.carbs < 0   ||
      typeof n?.fat     !== 'number'  || n.fat < 0
    ) {
      return res.status(422).json({ error: 'parse_failed' });
    }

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

    return res.json({ success: true, mealId: mealRef.id });
  } catch {
    return res.status(500).json({ error: 'ai_error' });
  }
});

// ─── POST /api/meal-suggestions ───────────────────────────────────────────────
app.post('/api/meal-suggestions', requireAuth, async (req, res) => {
  const { mood, context, goals } = req.body;
  const userId = req.uid;

  const FALLBACK = [
    { name: 'Grilled Chicken & Quinoa',   description: 'High-protein lean meal with complex carbs.',       estimatedCalories: 480, prepTime: '20 min' },
    { name: 'Salmon & Steamed Broccoli',  description: 'Omega-3 rich with anti-inflammatory greens.',       estimatedCalories: 390, prepTime: '15 min' },
    { name: 'Greek Salad with Chickpeas', description: 'Mediterranean fiber-rich bowl with healthy fats.',  estimatedCalories: 320, prepTime: '5 min'  },
  ];

  try {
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

Return: [{ "name": "string", "description": "string (max 120 chars)", "estimatedCalories": number, "prepTime": "string" }, ...]`;

    const model  = getGemini('gemini-1.5-pro');
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
    });

    const suggestions = JSON.parse(stripMarkdown(result.response.text()));
    if (!Array.isArray(suggestions) || suggestions.length === 0) {
      return res.json({ suggestions: FALLBACK });
    }

    while (suggestions.length < 3) suggestions.push(FALLBACK[suggestions.length]);
    return res.json({ suggestions: suggestions.slice(0, 3) });
  } catch {
    return res.json({ suggestions: FALLBACK, warning: 'ai_error_fallback' });
  }
});

// ─── GET /api/health ──────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'NutriSense AI API', version: '1.0.0' });
});

// ─── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`NutriSense AI API running on port ${PORT}`);
});
