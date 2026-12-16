export type Goal = 'Build Muscle' | 'Lose Fat' | 'Get Stronger' | 'Improve Fitness'
export type Level = 'Beginner' | 'Intermediate' | 'Advanced'
export type Equipment = 'Full Gym' | 'Dumbbells Only' | 'Bodyweight'
export type Sex = 'Male' | 'Female'
export type ActivityLevel = 'Sedentary' | 'Lightly Active' | 'Moderately Active' | 'Very Active' | 'Athlete'

export interface LiftLog {
  exercise: string
  weightKg: number
  reps: number
  /** Top-set weight (kg) for the last 8 logged sessions, oldest first. */
  trend: number[]
}

export interface Measurements {
  chestCm: number
  waistCm: number
  armCm: number
  thighCm: number
}

export interface SessionRecord {
  date: string
  focus: string
  durationMin: number
  volumeKg: number
  rpe: number
}

export interface Member {
  id: string
  name: string
  age: number
  sex: Sex
  heightCm: number
  weightKg: number
  targetWeightKg: number
  bodyFatPct: number
  goal: Goal
  level: Level
  activityLevel: ActivityLevel
  attendancePerWeek: number
  weeksTraining: number
  joined: string
  streakDays: number
  adherencePct: number
  measurements: Measurements
  lifts: LiftLog[]
  /** Sessions completed in each of the last 8 weeks, oldest first. */
  weeklySessions: number[]
  history: SessionRecord[]
  coachNote: string
}

export type MuscleGroup =
  | 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Glutes' | 'Core' | 'Full Body' | 'Conditioning'

export interface Exercise {
  id: string
  name: string
  primaryMuscle: MuscleGroup
  secondaryMuscles: string[]
  equipment: Equipment[]
  difficulty: Level
  mechanic: 'Compound' | 'Isolation' | 'Cardio' | 'Mobility'
  description: string
  cues: string[]
}

export interface ExercisePlan {
  name: string
  sets: number
  reps: string
  load: string
  rest: string
  why: string
}

export interface DayPlan {
  day: string
  weekday: string
  focus: string
  estimatedMinutes: number
  exercises: ExercisePlan[]
}

export interface SavedPlan {
  id: string
  title: string
  memberId: string
  memberName: string
  goal: Goal
  level: Level
  equipment: Equipment
  templateId: string
  templateName: string
  daysPerWeek: number
  createdAt: string
  seeded?: boolean
  days: DayPlan[]
}

export interface SplitTemplate {
  id: string
  name: string
  tagline: string
  bestFor: string
  /** focus sequence per supported days-per-week */
  schedules: Record<number, string[]>
}

export interface NutritionTargets {
  bmr: number
  tdee: number
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  proteinPct: number
  carbsPct: number
  fatPct: number
  waterL: number
  note: string
}

export interface ActivityItem {
  id: string
  memberName: string
  action: string
  detail: string
  timeAgo: string
  kind: 'pr' | 'plan' | 'session' | 'milestone' | 'nutrition'
}

export type View = 'dashboard' | 'members' | 'builder' | 'library' | 'saved'
