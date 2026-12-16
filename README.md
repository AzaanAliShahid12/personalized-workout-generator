# 🏋️ ForgeFit Planner — Personalized Workout Generator

A product-style web app that generates a personalised weekly training plan for gym
members from their **goal, experience level, split template, available days,
equipment, session length and logged past performance** — with nutrition targets,
a weekly calendar, an exercise library and print-ready plan sheets.

**Live demo:** https://personalized-workout-generator-beta.vercel.app

> **Demo / honesty note:** Members, measurements, performance logs and activity are
> **seeded simulated data** stored in the browser. Plans are produced by a transparent
> **rule-based generator** (goal/level set-rep schemes, split templates and
> percentage-of-logged-weight progression) — there is **no real AI/ML model and no
> Supabase backend connected**. The app shows a `DEMO · SIMULATED DATA` badge for this
> reason. A production version would store member performance in Supabase/Postgres and
> could layer an ML recommendation model on top of the same rules.

## Views & features

### 📊 Dashboard
- KPI stat cards: active members, sessions this week, average adherence, average lift gain
- SVG charts drawn from the data (no chart library): sessions-per-week **bar chart**,
  members-by-goal **donut chart**, strength-progression **line chart**, sparklines
- Recent activity feed (PRs, streaks, completed sessions, plan saves)
- Top-progress leaderboard with adherence bars and one-click "Build plan"

### 👥 Members
- 12 seeded member profiles with search, goal/level filters and 5 sort orders
- Full profile per member: body stats, BMI, body fat, measurements (chest/waist/arm/thigh),
  goal-weight progress, coach note, adherence ring and streak
- **Progression chart per main lift** (SVG line chart over the last 8 logged top sets)
  with estimated 1RM (Epley formula) and next-target load
- Training history table (date, focus, duration, volume, RPE) and nutrition targets

### ⚡ Plan Builder
- Member picker (loads come from that member's logged top sets)
- Goal, level, equipment and session-length controls with the resulting scheme shown live
  (sets × reps, rest, load % of logged top set, target RPE)
- **6 split templates:** Push/Pull/Legs, Upper/Lower, Full Body, PPL + Upper,
  Classic Body-Part Split, Hybrid Athlete — each with its supported days-per-week
- Attendance check: warns when the plan asks for more days than the member's habit
- **Weekly calendar view** (Mon–Sun training/rest days) plus day-by-day plan cards
- "Why this exercise?" explanation for every movement, **⇄ Swap** for alternatives,
  regenerate variations, save to Saved Plans, and a **print/export sheet**
  (print-friendly stylesheet with tick-boxes, or save as PDF)
- **Nutrition targets** beside the builder: calories + protein/carbs/fat macros computed
  with the Mifflin–St Jeor equation, activity multiplier and goal adjustment

### 📚 Exercise Library
- 59 exercises with primary/secondary muscles, equipment, difficulty, mechanic and coaching cues
- Search plus muscle-group chips, equipment and difficulty filters, 3 sort orders
- Detail modal per exercise, including which members currently track that lift

### 🗂️ Saved Plans
- Plans persist in `localStorage` (two sample plans are seeded on first visit)
- Search and sort, full plan viewer modal with weekly calendar, open back in the builder,
  duplicate, delete with confirmation, and print/export

Cross-cutting: sidebar app shell, toasts for every action, empty states, hover/focus
states, keyboard-accessible dialogs (Esc to close), and a responsive layout down to phones.

## How the generator works (the rules)

1. **Scheme** — goal + level select sets/reps/rest and a load percentage
   (e.g. Build Muscle, Intermediate → 4 × 8–12, 60–90s rest, 72% of logged top set).
2. **Split** — the chosen template assigns a focus (Push, Pull, Legs, …) to each weekday.
3. **Selection** — exercises are drawn from curated focus pools filtered by equipment,
   with the member's logged lifts prioritised; regenerate rotates the pool for variety.
4. **Loads** — known lifts load at the scheme percentage of the last logged top set,
   rounded to 2.5 kg; new lifts start as a calibration week at a capped RPE.
5. **Progression** — add 2.5 kg (or 1 rep) whenever every set hits the top of the rep range.
6. **Nutrition** — Mifflin–St Jeor BMR × activity multiplier, adjusted by goal
   (−500 kcal fat loss, +300 muscle gain, +200 strength, maintenance for fitness);
   protein set per kg bodyweight, fat as a calorie share, carbs fill the remainder.

## Tech stack

React 18 · TypeScript · Vite 5 · plain CSS design system (custom properties, no UI
framework, no chart library — charts are hand-drawn SVG)

## Architecture

```
src/
  types.ts               Typed domain models (Member, Exercise, SavedPlan, …)
  data/
    members.ts           12 seeded members + activity feed (simulated data)
    exercises.ts         59-exercise library with cues and equipment tags
  lib/
    engine.ts            Split templates, plan generator, nutrition maths, helpers
  components/
    charts.tsx           SVG LineChart / BarChart / DonutChart / Sparkline / ProgressRing
    ui.tsx               Toasts, Modal, ConfirmDialog, Avatar, Pill, StatCard, EmptyState
    plan.tsx             DayCard, WeeklyCalendar, NutritionCard, PrintSheet
  views/
    Dashboard.tsx        KPIs, charts, activity feed, leaderboard
    Members.tsx          Searchable member table + full member profile
    PlanBuilder.tsx      Template-based generator with calendar and print/export
    ExerciseLibrary.tsx  Searchable/filterable exercise catalogue
    SavedPlans.tsx       localStorage-backed saved plans
  App.tsx                Sidebar app shell, view routing, saved-plan state
  styles.css             Design system + responsive rules + print stylesheet
```

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # type-checks with tsc, outputs to dist/
```

Part of a gym-management product suite by Azaan Ali Shahid, alongside the Smart Gym
Management System and FitBook.
