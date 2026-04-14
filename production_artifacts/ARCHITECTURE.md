# NutriSense AI — Production Architecture

> **Agent Reading This:** This document is the single source of truth. Every statement is deterministic. Do not infer beyond what is written. Ambiguity = stop and report.

---

## 1. System Boundary Definitions

### 1.1 What is DETERMINISTIC vs AI-GENERATED

| Operation | Type | Responsible System |
|-----------|------|--------------------|
| User authentication | **DETERMINISTIC** | Firebase Auth |
| Saving a meal log | **DETERMINISTIC** | Firestore via client SDK |
| Calculating macro totals for a day | **DETERMINISTIC** | Client-side JavaScript math on Firestore data |
| Streak calculation (consecutive logging days) | **DETERMINISTIC** | Client-side JavaScript on Firestore timestamps |
| Parsing free-text meal input into macros | **AI-GENERATED** | Gemini API via Cloud Function |
| Generating meal suggestions | **AI-GENERATED** | Gemini API via Cloud Function |
| Weekly behavioral pattern analysis | **AI-GENERATED** | Gemini API via Cloud Function (scheduled) |

**Rule:** Never call the Gemini API directly from the frontend client. **All AI calls route through Cloud Functions only.**

### 1.2 What is STORED vs COMPUTED

| Data | Stored in Firestore | Computed on Client |
|------|---------------------|--------------------|
| Raw meal text input | ✅ Yes (`meals.rawInput`) | ❌ No |
| Parsed macro values (protein, carbs, fat, kcal) | ✅ Yes (`meals.nutrients`) | ❌ No |
| Mood tag | ✅ Yes (`meals.mood`) | ❌ No |
| Context tags | ✅ Yes (`meals.context[]`) | ❌ No |
| Daily macro totals | ❌ No | ✅ Yes — sum over today's `meals` |
| Current streak count | ❌ No | ✅ Yes — derived from `meals` timestamps |
| AI weekly report text | ✅ Yes (`weekly_reports.insights[]`) | ❌ No |
| User onboarding goals | ✅ Yes (`users.goals`) | ❌ No |

### 1.3 AI Failure Fallback Behavior

| Scenario | Behavior |
|----------|----------|
| Gemini API returns error or timeout | Show error toast. Do **NOT** block the user. Allow manual macro entry. |
| Gemini returns unparseable JSON | Cloud Function catches parse error, returns `{ error: "parse_failed" }`. Client shows manual input form. |
| Cloud Function cold start timeout | Retry once automatically after 2s. If second call fails, surface error state. |
| Weekly report generation fails | Report screen shows "Report unavailable this week." with a manual retry button. No crash. |
| No internet connection on client | Show offline banner. Disable AI features. Allow meal log entry to queue locally in `localStorage` for sync on reconnect. |

---

## 2. Data Flow Engine

### 2.1 Meal Logging Flow (Deterministic + AI)

```
User Input (text or dictation)
        │
        ▼
[Client] Validate: input not empty → enable "Log Meal" button
        │
        ▼
[Client] Call Firebase Callable Function: `parseMeal({ rawInput, userId })`
        │
        ▼
[Cloud Function: parseMeal]
  1. Receive rawInput string
  2. Build Gemini prompt (see §4.1 for exact prompt template)
  3. Call Gemini 1.5 Flash → expect JSON schema (see §4.2)
  4. Validate response schema strictly
  5. On success → write to Firestore: users/{userId}/meals/{mealId}
  6. Return { success: true, mealId }
  7. On failure → return { error: "parse_failed" | "ai_error" | "timeout" }
        │
        ▼
[Client] On success → Firestore `onSnapshot` listener auto-updates dashboard
[Client] On error   → Display inline error + open Manual Macro Entry form
```

### 2.2 Meal Suggestion Flow (Pure AI)

```
User taps "What should I eat?"
        │
        ▼
[Client] Reads from Zustand: { currentMood, currentContext, userGoals }
        │
        ▼
[Client] Call Firebase Callable Function: `getMealSuggestions({ mood, context, goals, userId })`
        │
        ▼
[Cloud Function: getMealSuggestions]
  1. Fetch user's last 5 meal logs from Firestore (for context personalization)
  2. Build Gemini prompt with mood + context + goals + history
  3. Call Gemini 1.5 Pro → expect array of 3 meal suggestion objects
  4. Return suggestions array to client
        │
        ▼
[Client] Display 3 AI Suggestion Cards with typing animation
[Client] On error: Display 3 hardcoded fallback suggestions based on user goal
```

### 2.3 Weekly Report Flow (Scheduled AI)

```
[Firebase Scheduled Function: runs every Sunday 23:55 UTC]
        │
        ▼
  1. Query all users (batch processed)
  2. For each user: fetch meals from past 7 days
  3. Aggregate: total calories, macro averages, mood frequency map
  4. If < 3 meals logged this week → skip report, log "insufficient_data"
  5. Build Gemini prompt with aggregated data
  6. Call Gemini 1.5 Pro → expect { summary: string, insights: string[] }
  7. Write to Firestore: users/{userId}/weekly_reports/{weekStartDate}
        │
        ▼
[Client] Insights page fetches latest report via `getDocs` on next load
```

### 2.4 What is CACHED vs LIVE

| Data | Strategy |
|------|----------|
| Current day's meals | **LIVE** — `onSnapshot` real-time listener |
| User profile & goals | **CACHED** in Zustand store on login, refreshed on profile update |
| Weekly report | **CACHED** — fetched once per page load (`getDocs`), no live listener |
| AI Meal Suggestions | **NOT CACHED** — fresh call every time user requests |
| Streak count | **COMPUTED LIVE** from meal timestamps on dashboard mount |

---

## 3. App State Machine & UI Lifecycle

### 3.1 Application States (Top-Level)

```
LOADING → AUTH_CHECK → [UNAUTHENTICATED | AUTHENTICATED]
                                │
                    UNAUTHENTICATED → ONBOARDING (3 steps) → AUTHENTICATED
                    AUTHENTICATED → HOME (default route)
```

### 3.2 Page-Level UI States

Every page component MUST handle ALL of the following states:

| State | Description | Visual Contract |
|-------|-------------|-----------------|
| `loading` | Data being fetched | Show skeleton shimmer cards |
| `empty` | No data exists yet | Show empty-state illustration + CTA |
| `success` | Data loaded correctly | Render full UI |
| `error` | Network or parse failure | Show error message + retry button |

### 3.3 Meal Logging Modal State Machine

```
CLOSED
  │ (User taps FAB)
  ▼
OPEN_IDLE                     ← User sees input field + mood tags
  │ (User types / dictates)
  ▼
INPUT_ACTIVE                  ← Mood tags become mandatory
  │ (User taps "Log Meal")
  ▼
SUBMITTING                    ← Show loading spinner, disable button
  │ (AI parse success)              │ (AI parse failure)
  ▼                                 ▼
SUCCESS → auto-close + toast    ERROR_MANUAL_ENTRY → show manual macro form
```

### 3.4 Route Structure

```
/                   → Redirect: if authenticated → /home, else → /onboarding
/onboarding         → Onboarding.jsx (3 steps, blocks if already completed)
/home               → Home.jsx (Dashboard with live macro data)
/log                → LogMeal.jsx (Meal entry, linked from FAB)
/insights           → Insights.jsx (Charts + AI pattern report)
/profile            → Profile.jsx (User settings)
```

**Route Guard Rule:** All routes except `/onboarding` and the auth screen require a valid Firebase Auth user. Redirect to onboarding if `auth.currentUser === null`.

---

## 4. Gemini API Contract (Execution Constraints)

### 4.1 parseMeal Prompt Template (EXACT — Do Not Modify)

```
You are a nutrition database API. Parse the user's food description and return ONLY valid JSON.
No explanations, no markdown, no extra text. Just valid JSON.

User input: "{rawInput}"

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
If you cannot parse the input, return: { "error": "unparseable" }
```

### 4.2 Expected Gemini Response Schema

```json
{
  "mealName": "Grilled Salmon & Asparagus",
  "nutrients": {
    "calories": 420,
    "protein": 42,
    "carbs": 8,
    "fat": 22
  }
}
```

**Validation rules in Cloud Function after Gemini responds:**
- `mealName` must be a non-empty string
- All nutrient values must be positive numbers
- `calories` must be > 0 and < 5000
- If ANY field fails → return `{ error: "parse_failed" }` to client

### 4.3 getMealSuggestions Response Schema

```json
[
  {
    "name": "string",
    "description": "string (max 120 chars)",
    "estimatedCalories": number,
    "prepTime": "string (e.g. '15 min')"
  }
]
```
Array must always contain exactly 3 items. If Gemini returns fewer, pad with hardcoded fallbacks.

### 4.4 AI Execution Limits (Hard Constraints)

| Constraint | Value |
|-----------|-------|
| Gemini model for parsing | `gemini-1.5-flash` (fast, cheap) |
| Gemini model for suggestions | `gemini-1.5-pro` (higher quality) |
| Gemini model for weekly report | `gemini-1.5-pro` |
| Max tokens per call | 512 (parsing), 1024 (suggestions), 2048 (report) |
| Retry attempts on failure | 1 automatic retry, then return error |
| API key storage | Google Cloud Secret Manager ONLY — NEVER in `.env` on server |

---

## 5. Failure Strategy (Complete)

### 5.1 Network Failure (Client Offline)

1. Detect via browser `navigator.onLine` and `window` event listeners.
2. Show persistent orange banner: `"You're offline. AI features are paused."`
3. Queue meal log entry to `localStorage` key `nutrisense_offline_queue[]`.
4. On reconnect: flush queue to Firestore via `addDoc` in sequence.
5. AI features (suggestions, parsing) are **disabled** offline — no fake results.

### 5.2 Firebase Auth Failure

1. If `onAuthStateChanged` fires with `null` user: redirect to `/onboarding`.
2. If Firestore permission denied error: log out user, clear Zustand store, redirect to `/onboarding`.

### 5.3 Corrupted Firestore Data

1. All Firestore reads are wrapped in `try/catch`.
2. If a required field is missing from a document, render that item in a degraded state (show `"—"` for missing values).
3. Never crash the page due to a single document's missing field.

### 5.4 Cloud Function Cold Start

1. All callable functions have a client-side timeout of **10 seconds**.
2. If timeout exceeded: show `"AI is taking longer than usual"` toast and offer manual input.

---

## 6. Execution Constraints for Agents

### 6.1 What Agents ARE Allowed to Implement

- All Firebase SDK calls using the browser client libraries.
- All Framer Motion animations defined in DESIGN.md.
- All Tailwind CSS classes matching the exact token values in DESIGN.md.
- All Zustant store shape defined in §3 of this document.
- Error states, loading states, and empty states for every component.

### 6.2 What Agents CANNOT Infer or Improvise

- ❌ Do NOT call Gemini from the frontend/client. **Backend only.**
- ❌ Do NOT store the Gemini API key in any frontend file.
- ❌ Do NOT create new Firestore collections not defined in Technical_Specification.md.
- ❌ Do NOT add features not defined in the Technical Specification feature set.
- ❌ Do NOT use any Tailwind classes that don't match the exact token values in DESIGN.md.
- ❌ Do NOT add placeholder `// TODO` comments — every function must be complete.
- ❌ Do NOT use `console.log` in production code — use silent `try/catch` with error state.

### 6.3 File Output Contract

| Phase | Output Directory |
|-------|-----------------|
| Config files | `app_build/` (root level) |
| Frontend source | `app_build/src/` |
| Cloud Functions | `app_build/functions/` |
| Firestore rules | `app_build/firestore.rules` |

---

## 7. Directory Structure (Exact)

```
app_build/
├── functions/
│   ├── index.js                   # parseMeal, getMealSuggestions, weeklyReport
│   └── package.json
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── GlassCard.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── ProgressRing.jsx
│   │   │   └── DataChip.jsx
│   │   ├── layout/
│   │   │   ├── TopNavbar.jsx
│   │   │   ├── SideNavbar.jsx
│   │   │   └── BottomNav.jsx
│   │   └── features/
│   │       ├── MealCard.jsx
│   │       └── MacroWidget.jsx
│   ├── pages/
│   │   ├── Onboarding.jsx
│   │   ├── Home.jsx
│   │   ├── LogMeal.jsx
│   │   ├── Insights.jsx
│   │   └── Profile.jsx
│   ├── services/
│   │   ├── firebase.js
│   │   ├── auth.js
│   │   ├── meals.js
│   │   ├── ai.js
│   │   └── streaks.js
│   ├── store/
│   │   └── useAppStore.js
│   ├── styles/
│   │   └── globals.css
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── firebase.json
├── firestore.rules
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```
