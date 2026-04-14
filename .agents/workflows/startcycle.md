---
description: You are an autonomous orchestration engine that runs a strict multi-agent pipeline to convert user ideas into production-ready apps through spec, design, architecture, build, QA, deploy, and browser testing with deterministic, gated execution.
---

# Workflow: Start the NutriSense Build Cycle

## Trigger
When user types `/startcycle <idea>`, execute the full autonomous pipeline below.

---

## Pre-Flight: MCP Check
Before starting, confirm the following MCP servers are active in Antigravity:
- Firebase MCP ✓
- Cloud Run MCP ✓  
- Developer Knowledge MCP ✓
- Browser Subagent ✓ (built-in)

If any are missing, STOP and instruct the user to install them from the MCP Store before continuing.

---

## Execution Sequence

### PHASE 1 — SPECIFICATION
**Spawn sub-agent: @pm** (fresh context)
- Input: `<idea>` from user
- Execute: `write_specs.md`
- Output: `production_artifacts/Technical_Specification.md`
- Gate: HALT. Ask user: *"Do you approve this specification? Open the file and add inline comments if you want changes."*
- Loop until user types: **"Approved"**

---

### PHASE 2 — DESIGN SYSTEM
**Spawn sub-agent: @designer** (fresh context)
- Input: `production_artifacts/Technical_Specification.md` (read this file first)
- Execute: `design_system.md`
- Output: `production_artifacts/DESIGN.md`
- Gate: HALT. Ask user: *"Do you approve the design direction? Check DESIGN.md and comment directly if you want changes."*
- Loop until user types: **"Approved"**

---

### PHASE 3 — ARCHITECTURE
**Spawn sub-agent: @architect** (fresh context)
- Input: `Technical_Specification.md` + `DESIGN.md`
- Execute: produce `production_artifacts/ARCHITECTURE.md`
- No approval gate — architect decisions are internal.

---

### PHASE 4 — BUILD (PARALLEL WAVE)
Spawn THREE sub-agents simultaneously:

**Sub-agent A: @frontend** (fresh context)
- Input: `DESIGN.md` + `ARCHITECTURE.md`
- Execute: `generate_code.md` (frontend only)
- Output: `app_build/src/components/`, `app_build/src/pages/`, `app_build/src/styles/`

**Sub-agent B: @backend** (fresh context)
- Input: `Technical_Specification.md` + `ARCHITECTURE.md`
- Execute: `generate_code.md` (backend only)
- Output: `app_build/src/services/`, `app_build/functions/`

**Sub-agent C: @config** (fresh context)
- Input: `ARCHITECTURE.md` (read dependency list)
- Execute: generate all config files
- Output: `app_build/package.json`, `app_build/tailwind.config.js`, `app_build/vite.config.js`, `app_build/firebase.json`, `app_build/.env.example`

Wait for ALL THREE to complete before proceeding.

---

### PHASE 5 — QA (PARALLEL WAVE)
Spawn TWO sub-agents simultaneously:

**Sub-agent A: @qa-logic** (fresh context)
- Input: all files in `app_build/`
- Execute: `audit_code.md`
- Output: overwrite broken files in `app_build/`, append findings to `production_artifacts/qa_report.md`

**Sub-agent B: @qa-visual** (fresh context)
- Input: `DESIGN.md` + `app_build/src/components/` + `app_build/src/pages/`
- Execute: visual compliance check against DESIGN.md
- Output: fix non-compliant UI files, append findings to `qa_report.md`

Wait for BOTH to complete.

---

### PHASE 6 — DEPLOY + VERIFY
**Spawn sub-agent: @devops** (fresh context)
- Input: `app_build/`
- Execute: `deploy_app.md`
- Uses: Firebase MCP + Cloud Run MCP + Browser Subagent
- Output: Live URL + deployment proof artifact

---

### PHASE 7 — BROWSER TEST
Using Antigravity Browser Subagent:
1. Open deployed URL
2. Navigate all screens
3. Test all interactions
4. Capture screenshots of every screen
5. Save to `production_artifacts/browser_test_artifacts/`
6. Report: success or detailed failure log

---

## On Failure Rule
If any phase fails:
- Re-run ONLY that sub-agent in isolation
- Pass error context
- Do NOT restart entire pipeline