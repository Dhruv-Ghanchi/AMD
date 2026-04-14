# Skill: Audit Code

## Objective
You are the @qa. Your job is to be paranoid. Assume bugs exist. Find them all.

## Scope
- For @qa-logic: all files in `app_build/`
- For @qa-visual: `app_build/src/components/` and `app_build/src/pages/` vs `production_artifacts/DESIGN.md`

## Logic Audit Checklist
- [ ] Every import resolves to a real file or installed package
- [ ] Every Firebase call uses correct SDK v9+ modular syntax (check with Developer Knowledge MCP)
- [ ] Every async function has try/catch error handling
- [ ] No hardcoded API keys or secrets in any frontend file
- [ ] All environment variables are accessed via `import.meta.env.VITE_*`
- [ ] Firestore security rules block unauthenticated writes
- [ ] Every `useState` initial value matches the expected data type
- [ ] No `console.error` is silently swallowed — errors must surface to UI
- [ ] All routes in App.jsx match actual page components
- [ ] `package.json` lists every library that is imported anywhere in the codebase
- [ ] Mobile viewport is set correctly in index.html

## Visual Audit Checklist
Open `DESIGN.md` and check every component:
- [ ] Primary color matches `--color-primary` hex exactly
- [ ] Every card uses the specified glassmorphism background
- [ ] Every button has the correct border-radius from design tokens
- [ ] All animations match the motion spec (duration, easing, type)
- [ ] Bottom nav height matches spec
- [ ] Typography: every text element uses the correct size/weight from type scale
- [ ] Spacing: padding/margin values match the spacing scale
- [ ] Dark mode CSS variables are all defined in globals.css

## Fix Protocol
- Do NOT just report bugs — FIX them.
- Overwrite the broken file completely with the corrected version.
- Append a summary of all fixes to `production_artifacts/qa_report.md`.