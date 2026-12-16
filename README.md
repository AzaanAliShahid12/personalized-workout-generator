# 🏋️ Personalized Workout Generator

A full-stack-style demo web app that generates a personalised weekly workout plan for gym members from their **goal, experience level, available days, equipment, and logged past performance**.

> **Demo note:** Members and performance history are seeded sample data stored in the browser. Plans are produced by a transparent **rule-based generator** (goal/level set-rep schemes plus percentage-of-logged-weight progression) — there is **no real AI/ML model and no Supabase backend connected**. A production version would store member performance in Supabase/Postgres and could layer an ML recommendation model on top.

## Features
- **Member selector** with seeded members, each with goal, level, attendance, and logged top sets (weight × reps) with a 6-log progress chart
- **Plan inputs:** goal (Build Muscle / Lose Fat / Get Stronger / Improve Fitness), level, days per week (2–6, with matching split), equipment (Full Gym / Dumbbells Only / Bodyweight)
- **Generated weekly plan:** day-by-day split (Push/Pull/Legs etc.), exercises with sets × reps and working load
- **Progression logic:** working weights are calculated as a percentage of the member's last logged weight for that lift; progressive-overload rule (+2.5 kg when all sets hit the top of the rep range)
- **"Why this exercise?" explanations** for every recommendation, including logged-history gains and calibration weeks for new lifts
- **Attendance check:** warns when the plan asks for more days than the member's current habit
- **Save / regenerate** plans (saved plans persist in localStorage)

## Tech stack
React 18 · TypeScript · Vite · plain CSS (no UI framework)

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build   # outputs to dist/
```

Part of a gym-management product suite by Azaan Ali Shahid, alongside Smart Gym Management System and FitBook.
