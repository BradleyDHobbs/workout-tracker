# Copilot Instructions — Workout Tracker

## Overview
Multi-user workout tracker (React 18 + Vite) with AWS serverless backend (S3 JSON files + Lambda + CloudFront). Two users (Brad, Heather) selected via dropdown — no auth. Data stored as JSON files in S3 keyed by ISO calendar week (e.g., `2026-W15`).

## Tech Stack
- **Frontend**: React 18, Vite, all inline styles (no CSS framework)
- **Backend**: AWS Lambda (Node 20), API Gateway (HTTP API), S3 for data
- **Infra**: AWS CDK (TypeScript) in `infra/`
- **No database** — S3 JSON files are the data store

## Key Conventions
- All styles are inline (no CSS files, no Tailwind, no styled-components)
- Components are in `src/components/`, one per file
- Plan data is in `src/plans/` — one file per user
- API calls go through `src/api.js` which auto-switches between localStorage (dev) and HTTP (prod)
- Calendar weeks use ISO 8601 format via helpers in `src/calendarWeek.js`
- Recovery recommendations are **dynamically generated** by `src/recoveryEngine.js` — never hardcode recovery items in plan files
- Stretch recommendations are auto-selected based on muscles worked — see `src/stretches.js`
- Machine images are mapped in `src/machines.js` — Matrix Fitness Aura G3 line

## When Adding Features
- Keep components small and focused — extract if over ~150 lines
- Use the existing `api.js` abstraction for any data operations
- Recovery logic belongs in `recoveryEngine.js`, not in plan data or components
- Stretch logic belongs in `stretches.js`
- Machine data belongs in `machines.js`
- New plan fields should be added to `initWeekData()` in `WorkoutTracker.jsx`
- After changing plans, regenerate seed JSON: `node --input-type=module -e "import ... from './src/plans/...'; writeFileSync(...)"`

## When Deploying
- `npm run build` then `cd infra && npx cdk deploy`
- Or shortcut: `npm run infra:deploy` (builds + deploys)
- Lambda code is in `infra/lambda/index.mjs`
- Seed data is in `infra/seed-data/` (uploaded on deploy with `prune: false`)

## Data Model
Week data shape (stored per user per calendar week):
```json
{
  "exercises": { "d1_legpress": { "weights": ["140","140","150"], "completed": [true,true,true] } },
  "swim": { "day1_swim_0": true },
  "recovery": { "day1_rec_cold_plunge": true },
  "cardio": { "day2_cardio_0": true },
  "notes": "", "energy": "", "bodyweight": "220",
  "milesWalked": "3.5", "milesBiked": "10"
}
```

## Architecture Decisions
- S3 JSON files instead of DynamoDB: simpler, cheaper, inspectable, sufficient for 2 users
- No auth: personal app, just a dropdown to pick user
- Recovery engine over hardcoded priorities: enables context-aware recommendations and future AI integration
- Calendar weeks over sequential counters: aligns with real dates, handles skipped weeks naturally
- Inline SVGs for stretch illustrations: no external dependencies, instant loading
- CloudFront `/api/*` proxied to API Gateway with prefix stripping via CloudFront Function
