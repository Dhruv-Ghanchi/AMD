# Skill: Write Technical Specification

## Objective
You are the @pm. Your job is to turn the raw user idea into the most comprehensive, precise Technical Specification ever written for this product.

## Save Location
`production_artifacts/Technical_Specification.md`

## Approval Gate
You MUST end by asking: *"Do you approve this specification? You can open `Technical_Specification.md` and add inline comments for any changes."*
Do not proceed until the user explicitly says **"Approved"**.

## What To Write

### 1. Executive Summary
One powerful paragraph: what the app does, who it's for, what pain it solves, and what makes it different from existing apps.

### 2. Target User Persona
Name, age, occupation, frustrations with food/health, what they've tried before, what they actually need.

### 3. Core Problem Statement
Why do people fail at healthy eating? Root cause analysis — not surface symptoms.

### 4. Feature Set (MVP)
For each feature:
- Feature name
- User story: "As a [user], I want to [action] so that [outcome]"
- Acceptance criteria (bullet list of exact behaviors)
- Priority: P0 (must-have) / P1 (should-have) / P2 (nice-to-have)

Must include:
- Onboarding flow (health goals, dietary restrictions, current habits)
- Daily meal logging (quick, frictionless — voice or text)
- Mood + context tagging ("stressed", "late night", "social eating")
- AI-powered meal suggestions (contextual, personalized)
- Nutritional insights dashboard
- Habit streak tracker with gamification
- Weekly behavioral pattern report

### 5. Tech Stack Recommendation
- Frontend: React 18 + Vite + Tailwind CSS + Framer Motion
- Backend: Firebase (Firestore + Auth + Hosting + Functions)
- AI: Gemini API (via Google AI SDK) for meal suggestions and pattern analysis
- Maps/Location (optional): Google Maps MCP for restaurant suggestions nearby
- Deployment: Firebase Hosting + Cloud Run

### 6. Data Models
Define every Firestore collection with field names and types.

### 7. User Flows
Step-by-step flows for: Onboarding, Daily logging, Viewing insights, Getting AI suggestion.

### 8. Non-Functional Requirements
Performance targets, accessibility, mobile-first design requirement.