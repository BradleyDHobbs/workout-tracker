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
- **Brad** — Fat Loss + Conditioning (4 workout types: Full Body Strength + Swim, Swim Conditioning, Full Body + Accessories + Cardio, Active Recovery Climbmill)
- **Heather** — Strength Training (3 workout types: Upper Body, Lower Body, Full Body + Cardio)

Each user has their own workout types, week data, and progress history. Users pick which workout type to do on any given day.

## Key Features

### Flexible Calendar-Based Scheduling
- Mon-Sun calendar grid shows the full week — tap any day to log a workout
- No fixed day assignments — users pick their workout type each day they train
- **Workout type picker** with auto-suggestions based on what's been done that week
- **Suggestion engine** (`src/suggestionEngine.js`) recommends workout types intelligently
- Users can work out 1-7 days per week — fully fluid scheduling
- Uses ISO 8601 calendar weeks (e.g., `2026-W15`)
- Navigate with arrows, tap date range to jump to today
- Week data stored as `{userId}/weeks/2026-W15.json`
- Skipped weeks simply have no data — no gaps to manage

### AI Coach Chat (`src/components/ChatPanel.jsx`)
- Floating chat button opens a bottom-sheet AI coach
- Dual provider: Claude (Anthropic) or OpenAI, controlled by `AI_PROVIDER` env var
- AI can answer questions about machines, stretches, recovery
- AI can generate custom workout plans on demand ("give me a 30-min cardio plan")
- Generated plans auto-save to S3 (`users/{userId}/custom-plans/`) for reuse
- Custom plans appear in the WorkoutTypePicker with an "AI" badge
- Lambda handles all AI calls — API keys never reach the browser
- Simple API token (`X-Chat-Token`) secures the chat endpoint
- System prompt includes: user's workout types, current week progress, available machines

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
  WorkoutTracker.jsx          # Main app shell, data model, V1→V2 migration
  api.js                      # API abstraction (localStorage locally, HTTP in prod)
  calendarWeek.js             # ISO week helpers + getDaysOfWeek, getDowFromDate
  recoveryEngine.js           # Rules-based recovery scoring engine
  suggestionEngine.js         # Workout type suggestion engine (Claude API-swappable)
  stretches.js                # Stretch database with muscle group mapping
  machines.js                 # Matrix Fitness machine data (images, URLs)
  plans/
    index.js                  # User list and plan lookup
    brad.js                   # Brad's workout types (workoutTypes[])
    sarah.js                  # Heather's workout types (workoutTypes[])
  components/
    CalendarGrid.jsx          # Mon-Sun calendar row with workout dots
    WorkoutTypePicker.jsx     # Auto-suggest modal for choosing workout type
    UserSelector.jsx          # User dropdown
    DayView.jsx               # Workout content wrapper with progress bar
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
# Deploy with AI keys:
# cd infra && npx cdk deploy -c anthropicKey=sk-ant-xxx -c openaiKey=sk-xxx -c chatToken=your-secret -c aiProvider=claude
npm run infra:destroy    # Tear down all AWS resources
npm run infra:diff       # Preview infrastructure changes
```

## Development Notes

- **Local mode**: When `VITE_API_URL` is not set, the app falls back to localStorage. In production builds, it auto-detects and uses `/api/*` (CloudFront proxy to API Gateway).
- **Adding a new user**: Add to `src/plans/index.js`, create a plan file in `src/plans/`, add to `infra/seed-data/users.json`, create seed directories.
- **Adding a new workout type**: Add to the user's plan file in `src/plans/`. Give it a unique `id`, descriptive `name`, and `sections[]`. The suggestion engine, recovery engine, and stretch guide auto-adapt.
- **Adding a new exercise**: Add to the relevant workout type's sections in the plan file. Exercise IDs (e.g., `d1_legpress`) are stable keys for weight history — never change them.
- **Recovery engine extensibility**: The `scoreRecovery(day)` function can be replaced with a Claude API call. The interface is `day → scored items[]`.
- **Suggestion engine extensibility**: The `suggestWorkout(context)` function in `src/suggestionEngine.js` can be replaced with a Claude API call. Interface: `{ workoutTypes, weekData, targetDay } → { suggestedTypeId, confidence, reason, alternatives }`.
- **Data migration**: Week data has two formats. V1 (flat `exercises/swim/cardio/recovery` maps) is auto-migrated to V2 (per-calendar-day `days` map) on read. ProgressReport handles both formats via `getExerciseFromWeekData()` helper.
- **Machine images**: Sourced from Matrix Fitness CDN (`assets.jhtbrand.co`). Add new machines to `src/machines.js`.
- **Plan file structure**: Plans use `workoutTypes[]` (not `days[]`). Each workout type has `id`, `legacyId` (for V1 migration), `name`, `desc`, `duration`, `color`, `optional`, and `sections[]`.
