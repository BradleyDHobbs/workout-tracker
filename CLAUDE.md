# Workout Tracker

Multi-user workout tracking app with smart recovery coaching, calendar-based week tracking, and historical progress reporting. Deployed as a static site on AWS (S3 + CloudFront + Lambda).

## Architecture

```
React (Vite) → CloudFront (HTTPS) → S3 Static Site
                    ↓ /api/*
              API Gateway → Lambda → S3 Data Bucket (JSON files)
```

- **Frontend**: React 18 + Vite, all inline styles (no CSS framework)
- **Backend**: Single Lambda function (Node 20) handling all API routes
- **Database**: JSON files in S3 — no DynamoDB, no RDS
- **Infrastructure**: AWS CDK (TypeScript) in `infra/`
- **Hosting**: CloudFront with HTTPS, S3 static site

**Live URL**: https://d1wzfrnxsvt77e.cloudfront.net

## Users

Two users, selected via dropdown (no authentication):
- **Brad** — Fat Loss + Conditioning (3-day plan + optional climbmill)
- **Heather** — Strength Training (3-day plan)

Each user has their own workout plan, week data, and progress history.

## Key Features

### Calendar-Based Week Tracking
- Uses ISO 8601 calendar weeks (e.g., `2026-W15`)
- Auto-detects current week on load
- Navigate with arrows, tap date range to jump to today
- Week data stored as `{userId}/weeks/2026-W15.json`
- Skipped weeks simply have no data — no gaps to manage

### Smart Recovery Engine (`src/recoveryEngine.js`)
- Dynamically analyzes each day's workout sections (strength, swim, cardio)
- Counts exercises, total sets, checks for supersets, swim yardage, lower vs upper body
- Scores recovery items with priority (recommended/optional/skip) and contextual reasons
- **No hardcoded recovery items in plan files** — engine generates everything
- Clean `scoreRecovery(day) → items[]` interface, designed for future Claude API swap
- Recovery ordering: Cold Plunge → Sauna → Stretch (stretch last when muscles are warmest)

### Context-Aware Stretch Guide (`src/stretches.js`)
- Maps workout day exercises to relevant stretches by muscle group
- Each stretch has instructions, hold times, and inline SVG stick-figure illustrations (`src/components/StretchIcons.jsx`)
- Expandable from the Stretch recovery card

### Machine Image Viewer (`src/machines.js`)
- All 16 Matrix Fitness Aura G3 machines mapped with product images and URLs
- Small image icon on each exercise card opens a modal with the machine photo
- Links to Matrix Fitness product pages

### Progress Reporting (`src/components/ProgressReport.jsx`)
- 8-week lookback with calendar week labels
- Strength progression: sparkline charts showing weight trends per exercise
- Bodyweight trend: sparkline over time
- Completion rates: bar chart per week
- Cardio totals: aggregate miles walked/ran and biked with sparklines

### Per-Week Tracking Fields
- Exercise weights and completion (per set)
- Swim/cardio/recovery checklist
- Bodyweight, energy level (1-10)
- Miles walked/ran, miles biked
- Weekly notes

## Project Structure

```
src/
  main.jsx                    # React entry point
  WorkoutTracker.jsx          # Main app shell (~300 lines)
  api.js                      # API abstraction (localStorage locally, HTTP in prod)
  calendarWeek.js             # ISO week helpers (getWeekKey, shiftWeek, formatWeekRange)
  recoveryEngine.js           # Rules-based recovery scoring engine
  stretches.js                # Stretch database with muscle group mapping
  machines.js                 # Matrix Fitness machine data (images, URLs)
  plans/
    index.js                  # User list and plan lookup
    brad.js                   # Brad's workout plan
    sarah.js                  # Heather's workout plan
  components/
    UserSelector.jsx          # User dropdown
    DayView.jsx               # Day content wrapper with progress bar
    StrengthSection.jsx       # Exercise cards with weight inputs + machine viewer
    SwimSection.jsx           # Swim checklist
    CardioSection.jsx         # Cardio checklist
    RecoverySection.jsx       # Smart recovery cards + stretch guide
    WeeklyNotes.jsx           # Notes tab with machine reference
    ProgressReport.jsx        # Historical charts and stats
    StretchIcons.jsx          # Inline SVG illustrations for stretches
    Badge.jsx                 # Section type badges
    Checkbox.jsx              # Toggle checkbox
    WeightInput.jsx           # Weight entry input
infra/
  stack.ts                    # AWS CDK stack (S3, Lambda, API Gateway, CloudFront)
  cdk.json                    # CDK config
  lambda/
    index.mjs                 # API handler (~100 lines)
  seed-data/                  # Initial data deployed to S3
```

## API Routes (Lambda)

| Method | Path | Description |
|--------|------|-------------|
| GET | /users | List all users |
| GET | /users/{userId}/plan | Get user's workout plan |
| GET | /users/{userId}/meta | Get user metadata |
| PUT | /users/{userId}/meta | Update user metadata |
| GET | /users/{userId}/weeks/{weekKey} | Get week data (e.g., 2026-W15) |
| PUT | /users/{userId}/weeks/{weekKey} | Save week data |
| GET | /users/{userId}/weeks?keys=W1,W2 | Batch fetch multiple weeks |

## S3 Data Structure

```
workout-tracker-data/
  users.json
  users/{userId}/plan.json
  users/{userId}/meta.json
  users/{userId}/weeks/2026-W15.json
```

## Commands

```bash
npm run dev              # Local dev server (port 3000, uses localStorage)
npm run build            # Production build
npm run infra:install    # Install CDK dependencies
npm run infra:deploy     # Build + deploy to AWS
npm run infra:destroy    # Tear down all AWS resources
npm run infra:diff       # Preview infrastructure changes
```

## Development Notes

- **Local mode**: When `VITE_API_URL` is not set, the app falls back to localStorage. In production builds, it auto-detects and uses `/api/*` (CloudFront proxy to API Gateway).
- **Adding a new user**: Add to `src/plans/index.js`, create a plan file in `src/plans/`, add to `infra/seed-data/users.json`, create seed directories.
- **Adding a new exercise**: Add to the relevant plan file. The recovery engine and stretch guide auto-adapt based on exercise names and section types.
- **Recovery engine extensibility**: The `scoreRecovery(day)` function can be replaced with a Claude API call. The interface is `day → scored items[]`.
- **Machine images**: Sourced from Matrix Fitness CDN (`assets.jhtbrand.co`). Add new machines to `src/machines.js`.
