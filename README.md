# Workout Tracker

A multi-user workout tracking app with smart recovery coaching, built for personal use. Deployed as a serverless static site on AWS.

**Live**: [https://d1wzfrnxsvt77e.cloudfront.net](https://d1wzfrnxsvt77e.cloudfront.net)

## Features

- **Multi-user** — Switch between users via dropdown (no auth needed)
- **Flexible calendar scheduling** — Mon-Sun calendar grid, tap any day to log a workout. No fixed day assignments — work out when you want
- **Smart workout suggestions** — When you tap a day, the app suggests what workout type to do based on what you've done that week (designed for future Claude API integration)
- **Calendar-based weeks** — Auto-detects current ISO week, browse past weeks with arrows
- **Smart recovery coach** — Rules engine analyzes your workout (exercises, sets, supersets, swim yardage) and recommends recovery with priority levels and contextual reasoning
- **Context-aware stretch guide** — Expandable stretch recommendations matched to muscles worked, with SVG stick-figure illustrations and instructions
- **Machine image viewer** — Tap the image icon on any exercise to see the Matrix Fitness machine photo
- **Progress reporting** — 8-week lookback with strength progression sparklines, bodyweight trends, completion rates, and aggregate cardio miles
- **Per-week tracking** — Exercise weights/completion, swim/cardio/recovery checklists, bodyweight, energy, miles walked/biked, notes

## Tech Stack

- **Frontend**: React 18 + Vite (all inline styles, no CSS framework)
- **Backend**: AWS Lambda (Node 20) + API Gateway (HTTP API)
- **Storage**: JSON files in S3 (no database)
- **Hosting**: S3 + CloudFront (HTTPS)
- **Infrastructure**: AWS CDK (TypeScript)

## Getting Started

### Local Development

```bash
npm install
npm run dev        # Starts on http://localhost:3000 (uses localStorage)
```

### Deploy to AWS

Requires AWS CLI configured and CDK bootstrapped.

```bash
npm run infra:install                  # Install CDK dependencies (first time)
cd infra && npx cdk bootstrap          # Bootstrap CDK (first time)
npm run infra:deploy                   # Build frontend + deploy everything
```

### Other Commands

```bash
npm run build              # Production build
npm run infra:diff         # Preview infrastructure changes
npm run infra:destroy      # Tear down all AWS resources
```

## Architecture

```
React (Vite) --> CloudFront (HTTPS) --> S3 Static Site
                      |
                   /api/*
                      |
                API Gateway --> Lambda --> S3 Data Bucket (JSON)
```

Data is stored as JSON files in S3, keyed by user and ISO calendar week:

```
users/{userId}/plan.json
users/{userId}/weeks/2026-W15.json
```

## Project Structure

```
src/
  WorkoutTracker.jsx        # Main app shell + data model + V1→V2 migration
  api.js                    # API abstraction (localStorage dev / HTTP prod)
  calendarWeek.js           # ISO 8601 week helpers + calendar grid helpers
  recoveryEngine.js         # Smart recovery scoring engine
  suggestionEngine.js       # Workout type suggestion engine (Claude API-ready)
  stretches.js              # Stretch database with muscle mapping
  machines.js               # Matrix Fitness machine data
  plans/                    # Per-user workout types (workoutTypes[])
  components/               # React components (CalendarGrid, WorkoutTypePicker, etc.)
infra/
  stack.ts                  # AWS CDK stack
  lambda/index.mjs          # API handler
  seed-data/                # Initial data for S3
```

## License

Personal project. Not licensed for redistribution.
