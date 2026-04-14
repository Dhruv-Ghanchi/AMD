# NutriSense AI - Technical Specification

## 1. Executive Summary
NutriSense AI is a mobile-first, smart food and health application that goes beyond simple calorie counting by addressing the psychological root causes behind poor dietary choices. By integrating mood-aware meal logging, AI-powered behavioral pattern analysis, and contextual meal suggestions powered by the Gemini API, NutriSense AI helps users understand *why* they make certain food choices. It transforms passive tracking into active behavioral change, providing personalized, actionable insights that guide users toward healthier habits without overwhelming them.

## 2. Target User Persona
- **Name**: Alex Chen
- **Age**: 30
- **Occupation**: Software Engineer
- **Frustrations**: Relies heavily on food delivery services, struggles with stress eating late at night, and finds traditional calorie counters tedious and guilt-inducing.
- **Past Attempts**: Tried MyFitnessPal and Noom, but stopped logging meals due to the friction of manual entry and lack of actionable advice.
- **Needs**: A simple, judgment-free tool that understands *context* (stress, lack of sleep, social pressure) and provides easy, realistic alternatives *before* the craving takes over.

## 3. Core Problem Statement
Traditional diet apps treat the symptom (calories in/out) rather than the root cause (emotional state, environment, habits). People fail at healthy eating because they make impulsive, emotionally-driven decisions when fatigued, stressed, or triggered by their environment. Without understanding these hidden triggers, users fall into cyclical patterns of restriction and bingeing. NutriSense AI believes the key to sustainable health is fixing the *behavioral loop* by making the user aware of their triggers and providing seamless alternatives at the point of decision.

## 4. Feature Set (MVP)

### Onboarding Flow (P0)
- **User Story**: As a new user, I want to share my health goals, restrictions, and habits so the app can personalize its advice.
- **Acceptance Criteria**:
  - Collect basic metrics (age, weight, height, goal).
  - Collect dietary restrictions (Vegan, Keto, Allergies).
  - Collect current habitual pain points (e.g., late-night snacking).

### Daily Meal Logging (P0)
- **User Story**: As a user, I want to quickly log my meals using text or voice so that logging doesn't feel like a chore.
- **Acceptance Criteria**:
  - Free-form text input processing (e.g., "I had a burger and fries").
  - Seamless voice dictation option.
  - AI parsing of input into nutritional components.

### Mood + Context Tagging (P0)
- **User Story**: As a user, I want to tag my emotional state and context when eating so I can uncover patterns.
- **Acceptance Criteria**:
  - Quick-select tags for mood (Stressed, Happy, Tired, Sad).
  - Context tags (Socially, Late Night, Rushed).
  - Strongly linked to a logged meal entry.

### AI-Powered Meal Suggestions (P0)
- **User Story**: As a user, I want personalized meal suggestions powered by Gemini so I know what to eat based on my current context.
- **Acceptance Criteria**:
  - Triggered by user requesting a contextual suggestion.
  - Gemini API generates 3 healthy, realistic options based on past preferences and current time/mood.
  - Includes basic prep/ordering instructions.

### Nutritional Insights Dashboard (P1)
- **User Story**: As a user, I want to see my daily macros and calories so I know if I'm on track.
- **Acceptance Criteria**:
  - Visual daily progress rings (Calories, Protein, Carbs, Fat).
  - History of logged meals for the week.

### Habit Streak Tracker with Gamification (P1)
- **User Story**: As a user, I want to see consecutive days of healthy choices so I stay motivated.
- **Acceptance Criteria**:
  - Maintain a streak for consistent daily logging.
  - Visual rewards/badges for hitting micro-goals (e.g., "3 days of healthy dinners").

### Weekly Behavioral Pattern Report (P2)
- **User Story**: As a user, I want a weekly AI summary of my habits so I understand what triggered my bad choices.
- **Acceptance Criteria**:
  - Gemini API analyzes the week's logs and mood tags.
  - Generates a concise summary (e.g., "You tend to eat high-sugar foods when tagged as 'Stressed'").

## 5. Tech Stack Recommendation
- **Frontend**: React 18 + Vite + Tailwind CSS + Framer Motion
- **Backend**: Firebase (Firestore + Auth + Hosting + Functions)
- **AI**: Gemini API (via Google AI SDK) for meal suggestions and pattern analysis
- **Search (optional)**: Google Maps MCP for restaurant suggestions nearby
- **Deployment**: Firebase Hosting + Cloud Run

## 6. Data Models

### `users` (Firestore Collection)
- `uid` (String, Auth ID)
- `name` (String)
- `email` (String)
- `goals` (Map: `{ targetWeight, targetCalories }`)
- `dietaryRestrictions` (Array of Strings)
- `createdAt` (Timestamp)

### `meals` (Firestore Collection)
- `mealId` (String, auto-generated)
- `userId` (String, reference to Users)
- `rawInput` (String)
- `parsedNutrients` (Map: `{ calories: Number, protein: Number, carbs: Number, fat: Number }`)
- `mood` (String)
- `context` (Array of Strings)
- `timestamp` (Timestamp)

### `weekly_reports` (Firestore Collection)
- `reportId` (String, auto-generated)
- `userId` (String, reference to Users)
- `weekStartDate` (Timestamp)
- `insights` (Array of Strings, AI generated)
- `createdAt` (Timestamp)

## 7. User Flows
- **Onboarding**: Welcome Screen -> Account Creation -> Setup Wizard (goals/diet) -> Main Dashboard.
- **Daily logging**: Dashboard -> Tap "+" or dictate -> App transcribes/parses meal -> Prompt for Mood/Context -> Save -> Dashboard updates.
- **Getting AI suggestion**: Dashboard -> Tap "What should I eat?" -> Select current mood/context -> View 3 Gemini-generated options.
- **Viewing insights**: Dashboard -> Tap "Insights" tab -> View Weekly Pattern Report.

## 8. Non-Functional Requirements
- **Performance**: Initial load time < 1.5s; fast, snappy animations using Framer Motion.
- **Design Philosophy**: Mobile-first approach, fully responsive, minimal input friction.
- **Accessibility**: WCAG 2.1 AA compliance.
- **Offline Capability**: Graceful error handling or temporary caching if the device is offline.
