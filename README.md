# APEX CIRCUIT — Beyond the Limit

A premium Formula racing web app built as a University UI/UX research project (Lab 09). Fully playable top-down race simulation, driver/garage/circuit selection with persistence, racing statistics, and Microsoft Clarity behavioural analytics with explicit consent. Frontend-only; no backend, auth or paid APIs.

## Quick start

```bash
npm install
cp .env.example .env   # Windows: copy .env.example .env
npm run dev            # http://localhost:5173
```

- Dev: `npm run dev`
- Type-check + production build: `npm run build`
- Preview build: `npm run preview`
- Lint: `npm run lint` (oxlint)

## Microsoft Clarity setup (mandatory)

1. Create a project at https://clarity.microsoft.com (free).
2. Copy your **Project ID** (Settings → Overview).
3. In `.env` set `VITE_CLARITY_PROJECT_ID=your_project_id`. On Vercel, add the same env var in Project Settings → Environment Variables, then redeploy.
4. The app uses the official **`@microsoft/clarity`** NPM package (`src/lib/clarity.ts`): `Clarity.init(id)` runs **once, only after consent**; `Clarity.consentV2()` grants/denies analytics storage; `Clarity.event()` fires the custom events below; `Clarity.setTag('app_version', …)` tags each session. No manual script injection.
5. Verify: accept the consent banner, open the deployed site, then check Clarity → Dashboard/Recordings after interacting. If no Project ID is set, the app runs normally with analytics disabled.

**Consent & privacy:** banner on first visit; Accept / Decline / Withdraw (footer) all work without blocking features. No names, emails, passwords or raw search terms are sent. Participant code & feedback fields carry `data-clarity-mask="true"`. Note: Clarity records DOM around the race `<canvas>`; individual canvas pixels are not HTML elements, so in-race actions are captured via custom events (`race_started`, `race_paused`, `race_restarted`, `race_completed`).

### Custom events
`home_viewed`, `driver_selected`, `driver_search_used`, `driver_filter_used`, `garage_opened`, `car_selected`, `car_customized`, `configuration_saved`, `circuit_selected`, `race_started`, `race_paused`, `race_restarted`, `race_completed`, `statistics_viewed`, `navigation_return_home`, `research_started`, `research_completed`, `task_error` (wired to meaningful failures where they occur).

## Deploy to Vercel
Import the repo, framework preset **Vite**, build `npm run build`, output `dist`. `vercel.json` rewrites all routes to `index.html` (SPA). Add `VITE_CLARITY_PROJECT_ID` and optionally `VITE_APP_VERSION` env vars.

## Behavioural UX research mode
Footer → **UX Research Study**: optional anonymous participant code (masked), tasks T01–T06 tick off only on real actions, per-task & total times, 1–5 rating, feedback, Export JSON/CSV. Nothing is fabricated.

## Before/after experiment
Set `VITE_APP_VERSION=baseline_v1` for the baseline build; rebuild/redeploy with `improved_v2` for the improved version. The value is stored in research exports and sent as Clarity tag `app_version` (filter sessions by it in Clarity).

## Conducting usability testing
Recruit, give the participant code, start the session (footer), ask them to work T01→T06 unaided, end session, export. Compare task times/completion in Clarity (heatmaps, rage/dead clicks, quick backs) against research exports.

## Relation to previous labs
- **Lab 07:** user testing & survey-based quantitative research on a **Ludo** interface. (Different product & dataset.)
- **Lab 08:** simulated interviews & sentiment analysis using an earlier **Apex Circuit** concept. (No findings invented here.)
- **Lab 09 (this app):** behavioural analytics with Microsoft Clarity on the functional Apex Circuit app.

Surveys (what people say), interviews (why) and Clarity behaviour (what they actually do) are complementary — and the Ludo and racing datasets must not be treated as measurements of the same interface.

## Structure
`src/{pages,components/{common,layout,racing,telemetry,research},data,store,lib/{clarity,research,storage},types,hooks,styles}` — pages: Home `/`, Drivers `/drivers`, Garage `/garage`, Circuits `/circuits`, Race `/race`, Statistics `/statistics`. Zustand + LocalStorage persistence. Recharts for stats; Canvas for the race.

## Accessibility
Keyboard driving + focus-visible outlines, labels on controls, touch pedals on mobile, `prefers-reduced-motion` respected, semantic landmarks, empty/error states throughout.
