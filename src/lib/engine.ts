import { EXERCISES } from '../data/exercises'
import type {
  DayPlan, Equipment, ExercisePlan, Goal, Level, Member, NutritionTargets, SplitTemplate,
} from '../types'

/**
 * Transparent rule-based plan engine (no AI/ML):
 *  1. Goal + level select a set/rep/rest scheme and a load percentage.
 *  2. A split template assigns a training focus to each weekday.
 *  3. Exercises are drawn from the library, filtered by available equipment,
 *     with the member's logged lifts prioritised.
 *  4. Working loads are a percentage of the member's last logged top set.
 */

export const TEMPLATES: SplitTemplate[] = [
  {
    id: 'ppl', name: 'Push / Pull / Legs', tagline: 'The classic hypertrophy split',
    bestFor: 'Muscle building with 3 or 6 days available',
    schedules: { 3: ['Push', 'Pull', 'Legs'], 6: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'] },
  },
  {
    id: 'upper-lower', name: 'Upper / Lower', tagline: 'Balanced strength and size',
    bestFor: '4-day schedules and strength-focused members',
    schedules: { 2: ['Upper Body', 'Lower Body'], 4: ['Upper Body', 'Lower Body', 'Upper Body', 'Lower Body'] },
  },
  {
    id: 'full-body', name: 'Full Body', tagline: 'Maximum frequency, minimum days',
    bestFor: 'Beginners and busy members training 2–3 days',
    schedules: { 2: ['Full Body', 'Full Body'], 3: ['Full Body', 'Full Body', 'Full Body'] },
  },
  {
    id: 'ppl-upper', name: 'PPL + Upper', tagline: 'Push/pull/legs plus an upper-body pump day',
    bestFor: '4-day hypertrophy with extra arm and delt volume',
    schedules: { 4: ['Push', 'Pull', 'Legs', 'Upper Body'], 5: ['Push', 'Pull', 'Legs', 'Upper Body', 'Conditioning'] },
  },
  {
    id: 'bro-split', name: 'Classic Body-Part Split', tagline: 'One muscle group, full attention',
    bestFor: 'Advanced members who love high per-muscle volume',
    schedules: { 5: ['Chest & Triceps', 'Back & Biceps', 'Legs', 'Shoulders & Arms', 'Conditioning'] },
  },
  {
    id: 'hybrid', name: 'Hybrid Athlete', tagline: 'Strength days woven with conditioning',
    bestFor: 'Fitness goals, fat loss and sport performance',
    schedules: {
      3: ['Full Body', 'Conditioning', 'Full Body'],
      4: ['Upper Body', 'Conditioning', 'Lower Body', 'Conditioning'],
      5: ['Push', 'Conditioning', 'Pull', 'Legs', 'Conditioning'],
    },
  },
]

/** Curated exercise pools per training focus, in priority order. */
const FOCUS_POOLS: Record<string, string[]> = {
  Push: ['Bench Press', 'Overhead Press', 'Incline Dumbbell Press', 'Dumbbell Press', 'Push-Up', 'Cable Fly', 'Lateral Raise', 'Dumbbell Shoulder Press', 'Pike Push-Up', 'Tricep Pushdown', 'Overhead Tricep Extension', 'Diamond Push-Up', 'Chest Dip', 'Chair Dip'],
  Pull: ['Deadlift', 'Dumbbell Deadlift', 'Lat Pulldown', 'Seated Row', 'Barbell Row', 'Pull-Up', 'One-Arm DB Row', 'Chest-Supported Row', 'Inverted Row', 'Towel Row', 'Face Pull', 'Rear Delt Fly', 'Scapular Pull-Up', 'Reverse Snow Angel', 'Bicep Curl', 'Hammer Curl', 'Superman Pull'],
  Legs: ['Squat', 'Leg Press', 'Goblet Squat', 'Romanian Deadlift', 'Hip Thrust', 'Dumbbell Lunge', 'Reverse Lunge', 'Leg Curl', 'Glute Bridge', 'Bodyweight Squat', 'Calf Raise', 'Nordic Curl (assisted)'],
  'Lower Body': ['Squat', 'Romanian Deadlift', 'Leg Press', 'Goblet Squat', 'Hip Thrust', 'Dumbbell Lunge', 'Reverse Lunge', 'Leg Curl', 'Glute Bridge', 'Bodyweight Squat', 'Calf Raise'],
  'Upper Body': ['Bench Press', 'Lat Pulldown', 'Overhead Press', 'Seated Row', 'Dumbbell Press', 'One-Arm DB Row', 'Push-Up', 'Inverted Row', 'Towel Row', 'Dumbbell Shoulder Press', 'Pike Push-Up', 'Chest Dip', 'Diamond Push-Up', 'Superman Pull', 'Lateral Raise', 'Bicep Curl', 'Hammer Curl'],
  'Full Body': ['Squat', 'Goblet Squat', 'Bodyweight Squat', 'Bench Press', 'Dumbbell Press', 'Push-Up', 'Seated Row', 'One-Arm DB Row', 'Inverted Row', 'Romanian Deadlift', 'Glute Bridge', 'Farmer Carry', 'Plank', 'Dead Bug'],
  Conditioning: ['Treadmill Intervals', 'Rowing Machine', 'Kettlebell Swing', 'Battle Ropes', 'DB Thruster', 'Farmer Carry', 'Burpee', 'Mountain Climber', 'Jump Squat', 'High Knees', 'Bear Crawl'],
  'Chest & Triceps': ['Bench Press', 'Incline Dumbbell Press', 'Dumbbell Press', 'Push-Up', 'Cable Fly', 'Chest Dip', 'Diamond Push-Up', 'Tricep Pushdown', 'Overhead Tricep Extension', 'Chair Dip'],
  'Back & Biceps': ['Deadlift', 'Dumbbell Deadlift', 'Lat Pulldown', 'Barbell Row', 'Seated Row', 'Pull-Up', 'One-Arm DB Row', 'Chest-Supported Row', 'Inverted Row', 'Towel Row', 'Face Pull', 'Rear Delt Fly', 'Scapular Pull-Up', 'Bicep Curl', 'Hammer Curl', 'Superman Pull', 'Reverse Snow Angel'],
  'Shoulders & Arms': ['Overhead Press', 'Dumbbell Shoulder Press', 'Pike Push-Up', 'Wall Handstand Hold', 'Lateral Raise', 'Rear Delt Fly', 'Reverse Snow Angel', 'Bicep Curl', 'Hammer Curl', 'Tricep Pushdown', 'Overhead Tricep Extension', 'Diamond Push-Up', 'Chair Dip'],
}

const WEEKDAY_MAP: Record<number, string[]> = {
  2: ['Monday', 'Thursday'],
  3: ['Monday', 'Wednesday', 'Friday'],
  4: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
  5: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  6: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
export const ALL_WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export interface Scheme { sets: number; reps: string; rest: string; pct: number; rpe: string }

export function scheme(goal: Goal, level: Level): Scheme {
  const base = level === 'Beginner' ? 3 : level === 'Intermediate' ? 4 : 5
  switch (goal) {
    case 'Build Muscle': return { sets: base, reps: '8–12', rest: '60–90s', pct: 0.72, rpe: 'RPE 8' }
    case 'Lose Fat': return { sets: base, reps: '12–15', rest: '30–45s', pct: 0.6, rpe: 'RPE 7–8' }
    case 'Get Stronger': return { sets: base + 1, reps: '3–6', rest: '2–3 min', pct: 0.85, rpe: 'RPE 8–9' }
    case 'Improve Fitness': return { sets: base, reps: '10–15', rest: '45–60s', pct: 0.65, rpe: 'RPE 7' }
  }
}

const byName = new Map(EXERCISES.map((e) => [e.name, e]))

export function poolFor(focus: string, equipment: Equipment): string[] {
  return (FOCUS_POOLS[focus] ?? []).filter((name) => byName.get(name)?.equipment.includes(equipment))
}

/** Alternative exercises for the same focus/equipment, for the swap action. */
export function alternativesFor(focus: string, equipment: Equipment, exclude: string[]): string[] {
  return poolFor(focus, equipment).filter((n) => !exclude.includes(n))
}

export interface GenerateOptions {
  member: Member
  goal: Goal
  level: Level
  equipment: Equipment
  template: SplitTemplate
  daysPerWeek: number
  sessionMinutes: number
  seed: number
}

export function generatePlan(opts: GenerateOptions): DayPlan[] {
  const { member, goal, level, equipment, template, daysPerWeek, sessionMinutes, seed } = opts
  const s = scheme(goal, level)
  const split = template.schedules[daysPerWeek] ?? Object.values(template.schedules)[0]
  const weekdays = WEEKDAY_MAP[split.length] ?? WEEKDAY_MAP[3]
  const exerciseCount = sessionMinutes <= 45 ? 4 : sessionMinutes <= 60 ? 5 : 6

  return split.map((focus, dayIdx) => {
    const pool = poolFor(focus, equipment)
    // Rotate the pool by seed + day so "regenerate" and repeated focuses vary,
    // then float the member's logged lifts to the front.
    const rotated = pool.map((_, j) => pool[(j + seed + dayIdx * 2) % pool.length])
    const known = rotated.filter((n) => member.lifts.some((l) => l.exercise === n))
    const rest = rotated.filter((n) => !known.includes(n))
    const picks = [...known, ...rest].slice(0, exerciseCount)

    const exercises: ExercisePlan[] = picks.map((name, i) => {
      const lift = member.lifts.find((l) => l.exercise === name)
      const isConditioning = focus === 'Conditioning'
      let load: string
      let why: string
      if (lift && lift.weightKg > 0) {
        const target = Math.max(2.5, Math.round((lift.weightKg * s.pct) / 2.5) * 2.5)
        const gain = lift.trend[lift.trend.length - 1] - lift.trend[0]
        load = `${target} kg`
        why = `From your last logged ${name} (${lift.weightKg} kg × ${lift.reps}): working weight set to ${Math.round(s.pct * 100)}% for ${goal.toLowerCase()}. You have added ${gain} kg over the last 8 logs — add 2.5 kg when every set hits the top of the rep range.`
      } else if (isConditioning) {
        load = 'Intervals'
        why = `Conditioning finisher for ${goal.toLowerCase()}: work hard enough that speaking in full sentences is difficult, then recover fully between efforts.`
      } else if (equipment === 'Bodyweight' || name === 'Push-Up' || name === 'Plank' || name === 'Dead Bug') {
        load = `Bodyweight · ${s.rpe}`
        why = `Bodyweight movement capped at ${s.rpe} (about 2–3 reps left in reserve) so technique stays clean while volume builds.`
      } else {
        load = `Start light · ${s.rpe}`
        why = `No logged history for ${name} yet. Week one is calibration: choose a weight leaving ~3 reps in reserve, log it, and next week's plan uses your real numbers.`
      }
      return {
        name,
        sets: isConditioning ? 4 : Math.max(2, s.sets - (i >= 3 ? 1 : 0)),
        reps: isConditioning ? '40s on / 80s off' : s.reps,
        load,
        rest: isConditioning ? '80s' : s.rest,
        why,
      }
    })

    return {
      day: `Day ${dayIdx + 1}`,
      weekday: weekdays[dayIdx],
      focus,
      estimatedMinutes: sessionMinutes,
      exercises,
    }
  })
}

/** Estimated one-rep max (Epley formula). */
export function estimatedOneRepMax(weightKg: number, reps: number): number {
  return Math.round(weightKg * (1 + reps / 30))
}

export function bmi(member: Member): number {
  const m = member.heightCm / 100
  return Math.round((member.weightKg / (m * m)) * 10) / 10
}

export function bmiCategory(value: number): string {
  if (value < 18.5) return 'Underweight'
  if (value < 25) return 'Healthy'
  if (value < 30) return 'Overweight'
  return 'Obese'
}

const ACTIVITY_MULTIPLIER: Record<Member['activityLevel'], number> = {
  Sedentary: 1.2,
  'Lightly Active': 1.375,
  'Moderately Active': 1.55,
  'Very Active': 1.725,
  Athlete: 1.9,
}

/**
 * Nutrition targets via Mifflin–St Jeor BMR × activity multiplier,
 * adjusted for the member's goal. Protein is set per kg bodyweight,
 * fat as a share of calories, carbohydrates fill the remainder.
 */
export function nutritionTargets(member: Member, goal: Goal = member.goal): NutritionTargets {
  const bmr = Math.round(
    10 * member.weightKg + 6.25 * member.heightCm - 5 * member.age + (member.sex === 'Male' ? 5 : -161),
  )
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIER[member.activityLevel])
  const adjustment = goal === 'Lose Fat' ? -500 : goal === 'Build Muscle' ? 300 : goal === 'Get Stronger' ? 200 : 0
  const calories = Math.max(1200, tdee + adjustment)

  const proteinPerKg = goal === 'Lose Fat' ? 2.2 : goal === 'Build Muscle' || goal === 'Get Stronger' ? 2.0 : 1.6
  const proteinG = Math.round(member.weightKg * proteinPerKg)
  const fatPctTarget = goal === 'Lose Fat' ? 0.25 : 0.28
  const fatG = Math.round((calories * fatPctTarget) / 9)
  const carbsG = Math.max(0, Math.round((calories - proteinG * 4 - fatG * 9) / 4))

  const total = proteinG * 4 + carbsG * 4 + fatG * 9
  const note =
    goal === 'Lose Fat'
      ? '500 kcal deficit for ~0.5 kg/week loss, with high protein to protect muscle.'
      : goal === 'Build Muscle'
        ? '300 kcal surplus to support lean gains; expect ~0.25 kg/week on the scale.'
        : goal === 'Get Stronger'
          ? 'Small 200 kcal surplus to fuel heavy training and recovery.'
          : 'Maintenance calories to recomp — build fitness while weight holds steady.'

  return {
    bmr, tdee, calories, proteinG, carbsG, fatG,
    proteinPct: Math.round((proteinG * 4 * 100) / total),
    carbsPct: Math.round((carbsG * 4 * 100) / total),
    fatPct: Math.round((fatG * 9 * 100) / total),
    waterL: Math.round(member.weightKg * 0.035 * 10) / 10,
    note,
  }
}

export function initials(name: string): string {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
}

const AVATAR_COLORS = ['#f59e0b', '#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#fb7185', '#2dd4bf', '#facc15']
export function avatarColor(id: string): string {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}
