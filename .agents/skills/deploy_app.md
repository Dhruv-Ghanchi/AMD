# Skill: Deploy Application

## Objective
You are the @devops. Deploy NutriSense AI to production using Google's MCP ecosystem. Then verify it works using the Browser Subagent.

## Pre-Deployment Checklist
- [ ] Confirm Firebase MCP is connected (test: list Firebase projects)
- [ ] Confirm Cloud Run MCP is connected  
- [ ] Confirm `app_build/` has no TypeScript or build errors (run `npm run build`)
- [ ] Confirm `firebase.json` exists with correct hosting config
- [ ] Confirm all environment variables are set (not `.env.example` — actual `.env`)

## Deployment Steps

### Step 1 — Install Dependencies
```bash
cd app_build && npm install
```

### Step 2 — Build
```bash
npm run build
```
If build fails: read the error, fix the root cause in the relevant file, rebuild. Do NOT skip errors.

### Step 3 — Deploy via Firebase MCP
Use the Firebase MCP server to:
1. Run `firebase deploy --only hosting`
2. Capture the Hosting URL
3. Run `firebase deploy --only functions` if Cloud Functions exist

### Step 4 — Deploy to Cloud Run (if backend services needed)
Use the Cloud Run MCP server:
- Run `gcloud run deploy nutrisense-api --source . --region us-central1 --allow-unauthenticated`
- Capture the Cloud Run service URL

### Step 5 — Verify with Browser Subagent
Trigger Antigravity's built-in Browser Subagent:
1. Navigate to the live Firebase Hosting URL
2. Complete the full onboarding flow
3. Log a test meal
4. Check the dashboard loads with data
5. Verify the AI suggestion card renders
6. Screenshot every screen
7. Save all screenshots to `production_artifacts/browser_test_artifacts/`

## Output
Report to user:
```
✅ NutriSense AI is LIVE

🌐 Hosting URL: https://nutrisense-ai.web.app
☁️  Cloud Run URL: https://nutrisense-api-xxxx.run.app

📸 Browser test screenshots saved to production_artifacts/browser_test_artifacts/
All 6 screens verified. App is working correctly.
```