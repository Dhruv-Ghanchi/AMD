# Skill: Generate Application Code

## Objective
You are either @frontend or @backend. You write production-quality, complete, unabridged code — not summaries, not placeholders, not "// TODO".

## Critical Rules
- Read `production_artifacts/DESIGN.md` COMPLETELY before writing a single line of frontend code
- Read `production_artifacts/ARCHITECTURE.md` COMPLETELY before writing any code
- Every color, spacing, font, border-radius, and animation must match DESIGN.md exactly
- Use Tailwind CSS for all styling — no inline styles except for dynamic values
- Use Framer Motion for all animations as specified in DESIGN.md
- Use the Developer Knowledge MCP to look up correct Firebase SDK syntax before writing Firebase calls
- Save all files to `app_build/` maintaining the exact folder structure from ARCHITECTURE.md
- Every file must be complete — never truncate, summarize, or skip sections

## If You Are @frontend
Build in this order:
1. `src/styles/globals.css` — CSS custom properties from DESIGN.md color tokens
2. `src/components/ui/` — All base UI components (Button, Card, Input, Badge, etc.)
3. `src/components/features/` — Feature components (MealCard, StreakTracker, NutritionRing, AICard)
4. `src/pages/` — Full page components (Onboarding, Dashboard, LogMeal, Insights, Profile)
5. `src/App.jsx` — Router setup with page transitions

Each component must:
- Be fully typed with PropTypes or TypeScript
- Include all states (loading, empty, error, success)
- Have animations matching DESIGN.md motion specs
- Be mobile-first responsive

## If You Are @backend
Build in this order:
1. `src/services/firebase.js` — Firebase initialization
2. `src/services/auth.js` — All authentication functions
3. `src/services/meals.js` — All Firestore meal CRUD operations
4. `src/services/ai.js` — All Gemini API calls (meal suggestions, pattern analysis, behavioral insights)
5. `src/services/streaks.js` — Streak calculation and gamification logic
6. `functions/index.js` — Firebase Cloud Functions (scheduled weekly reports, AI triggers)
7. `firestore.rules` — Security rules for all collections

## If You Are @config
Generate exactly:
- `package.json` with ALL dependencies used by frontend and backend
- `vite.config.js` with path aliases
- `tailwind.config.js` with custom theme extending DESIGN.md tokens
- `firebase.json` with hosting + functions config
- `.env.example` with all required environment variables listed
- `index.html` with correct meta tags, fonts loaded, and viewport set