import type { ActivityItem, Member, SessionRecord } from '../types'

/** Seeded demo members. All people, measurements and logs are simulated. */

const FOCI = ['Push', 'Pull', 'Legs', 'Upper Body', 'Full Body', 'Conditioning']

function history(seed: number, baseVolume: number, baseMin: number): SessionRecord[] {
  const out: SessionRecord[] = []
  for (let i = 0; i < 8; i++) {
    const d = new Date(2026, 11, 14 - i * 2 - (seed % 2))
    out.push({
      date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      focus: FOCI[(seed + i) % FOCI.length],
      durationMin: baseMin + ((seed * 7 + i * 3) % 16) - 6,
      volumeKg: Math.round((baseVolume * (1 - i * 0.018) + ((seed + i * 13) % 400)) / 10) * 10,
      rpe: 6.5 + ((seed + i * 2) % 6) * 0.5,
    })
  }
  return out
}

export const MEMBERS: Member[] = [
  {
    id: 'm1', name: 'Ahmed Raza', age: 26, sex: 'Male', heightCm: 178, weightKg: 82, targetWeightKg: 86,
    bodyFatPct: 15.2, goal: 'Build Muscle', level: 'Intermediate', activityLevel: 'Very Active',
    attendancePerWeek: 4, weeksTraining: 32, joined: 'Apr 2026', streakDays: 12, adherencePct: 88,
    measurements: { chestCm: 104, waistCm: 82, armCm: 38, thighCm: 60 },
    lifts: [
      { exercise: 'Bench Press', weightKg: 80, reps: 8, trend: [55, 60, 65, 70, 72.5, 75, 77.5, 80] },
      { exercise: 'Squat', weightKg: 110, reps: 6, trend: [75, 80, 90, 95, 100, 102.5, 105, 110] },
      { exercise: 'Deadlift', weightKg: 140, reps: 5, trend: [95, 100, 110, 120, 127.5, 130, 135, 140] },
    ],
    weeklySessions: [3, 4, 4, 3, 4, 5, 4, 4], history: history(1, 9800, 68),
    coachNote: 'Responds well to higher pressing volume. Watch left-shoulder mobility on overhead work.',
  },
  {
    id: 'm2', name: 'Sara Khan', age: 24, sex: 'Female', heightCm: 163, weightKg: 68, targetWeightKg: 60,
    bodyFatPct: 29.4, goal: 'Lose Fat', level: 'Beginner', activityLevel: 'Moderately Active',
    attendancePerWeek: 3, weeksTraining: 10, joined: 'Sep 2026', streakDays: 6, adherencePct: 82,
    measurements: { chestCm: 92, waistCm: 78, armCm: 29, thighCm: 56 },
    lifts: [
      { exercise: 'Goblet Squat', weightKg: 16, reps: 12, trend: [6, 8, 10, 12, 12, 14, 14, 16] },
      { exercise: 'Dumbbell Press', weightKg: 10, reps: 10, trend: [4, 5, 6, 8, 8, 8, 10, 10] },
      { exercise: 'Lat Pulldown', weightKg: 35, reps: 10, trend: [18, 20, 25, 25, 30, 30, 32.5, 35] },
    ],
    weeklySessions: [2, 3, 2, 3, 3, 3, 4, 3], history: history(2, 4200, 52),
    coachNote: 'Great consistency for a beginner. Prefers morning sessions; keep rests short for conditioning effect.',
  },
  {
    id: 'm3', name: 'Ali Hassan', age: 31, sex: 'Male', heightCm: 182, weightKg: 94, targetWeightKg: 96,
    bodyFatPct: 13.8, goal: 'Get Stronger', level: 'Advanced', activityLevel: 'Athlete',
    attendancePerWeek: 5, weeksTraining: 96, joined: 'Jan 2025', streakDays: 21, adherencePct: 95,
    measurements: { chestCm: 114, waistCm: 88, armCm: 43, thighCm: 67 },
    lifts: [
      { exercise: 'Bench Press', weightKg: 120, reps: 5, trend: [100, 105, 107.5, 110, 112.5, 115, 117.5, 120] },
      { exercise: 'Squat', weightKg: 170, reps: 4, trend: [145, 150, 155, 157.5, 160, 162.5, 167.5, 170] },
      { exercise: 'Deadlift', weightKg: 210, reps: 3, trend: [185, 190, 195, 197.5, 200, 202.5, 207.5, 210] },
    ],
    weeklySessions: [5, 5, 4, 5, 5, 5, 4, 5], history: history(3, 15200, 84),
    coachNote: 'Preparing for a local powerlifting meet. Deload every 4th week; competition commands on bench.',
  },
  {
    id: 'm4', name: 'Fatima Noor', age: 29, sex: 'Female', heightCm: 167, weightKg: 63, targetWeightKg: 62,
    bodyFatPct: 24.1, goal: 'Improve Fitness', level: 'Intermediate', activityLevel: 'Moderately Active',
    attendancePerWeek: 3, weeksTraining: 24, joined: 'Jun 2026', streakDays: 9, adherencePct: 86,
    measurements: { chestCm: 90, waistCm: 70, armCm: 28, thighCm: 55 },
    lifts: [
      { exercise: 'Romanian Deadlift', weightKg: 60, reps: 10, trend: [35, 40, 45, 50, 52.5, 55, 57.5, 60] },
      { exercise: 'Overhead Press', weightKg: 30, reps: 8, trend: [17.5, 20, 22.5, 25, 25, 27.5, 27.5, 30] },
      { exercise: 'Seated Row', weightKg: 45, reps: 10, trend: [27.5, 30, 32.5, 35, 37.5, 40, 42.5, 45] },
    ],
    weeklySessions: [3, 3, 4, 3, 3, 4, 3, 3], history: history(4, 6100, 58),
    coachNote: 'Desk job — prioritise posture work (face pulls, rows) and hip mobility each session.',
  },
  {
    id: 'm5', name: 'Usman Tariq', age: 22, sex: 'Male', heightCm: 174, weightKg: 64, targetWeightKg: 72,
    bodyFatPct: 11.5, goal: 'Build Muscle', level: 'Beginner', activityLevel: 'Lightly Active',
    attendancePerWeek: 2, weeksTraining: 6, joined: 'Oct 2026', streakDays: 3, adherencePct: 67,
    measurements: { chestCm: 90, waistCm: 72, armCm: 30, thighCm: 51 },
    lifts: [
      { exercise: 'Bench Press', weightKg: 40, reps: 10, trend: [20, 25, 27.5, 30, 32.5, 35, 37.5, 40] },
      { exercise: 'Leg Press', weightKg: 90, reps: 12, trend: [45, 50, 60, 70, 75, 80, 85, 90] },
      { exercise: 'Bicep Curl', weightKg: 12, reps: 12, trend: [5, 6, 8, 8, 10, 10, 10, 12] },
    ],
    weeklySessions: [2, 2, 1, 2, 3, 2, 2, 2], history: history(5, 3800, 48),
    coachNote: 'Under-eating for his goal — nutrition target set with a surplus and a daily protein floor.',
  },
  {
    id: 'm6', name: 'Ayesha Malik', age: 27, sex: 'Female', heightCm: 160, weightKg: 57, targetWeightKg: 60,
    bodyFatPct: 21.6, goal: 'Build Muscle', level: 'Intermediate', activityLevel: 'Very Active',
    attendancePerWeek: 4, weeksTraining: 40, joined: 'Feb 2026', streakDays: 15, adherencePct: 91,
    measurements: { chestCm: 88, waistCm: 66, armCm: 29, thighCm: 57 },
    lifts: [
      { exercise: 'Hip Thrust', weightKg: 95, reps: 10, trend: [60, 65, 72.5, 80, 85, 87.5, 92.5, 95] },
      { exercise: 'Romanian Deadlift', weightKg: 70, reps: 8, trend: [45, 50, 55, 57.5, 62.5, 65, 67.5, 70] },
      { exercise: 'Lat Pulldown', weightKg: 45, reps: 10, trend: [30, 32.5, 35, 37.5, 40, 40, 42.5, 45] },
    ],
    weeklySessions: [4, 4, 5, 4, 4, 4, 5, 4], history: history(6, 7400, 66),
    coachNote: 'Glute-focused block is working. Add paused hip thrusts next mesocycle.',
  },
  {
    id: 'm7', name: 'Bilal Ahmed', age: 35, sex: 'Male', heightCm: 176, weightKg: 91, targetWeightKg: 82,
    bodyFatPct: 26.9, goal: 'Lose Fat', level: 'Intermediate', activityLevel: 'Lightly Active',
    attendancePerWeek: 3, weeksTraining: 18, joined: 'Jul 2026', streakDays: 5, adherencePct: 74,
    measurements: { chestCm: 108, waistCm: 98, armCm: 38, thighCm: 62 },
    lifts: [
      { exercise: 'Leg Press', weightKg: 160, reps: 12, trend: [110, 120, 130, 135, 145, 150, 155, 160] },
      { exercise: 'Seated Row', weightKg: 65, reps: 10, trend: [45, 50, 52.5, 55, 57.5, 60, 62.5, 65] },
      { exercise: 'Dumbbell Press', weightKg: 26, reps: 10, trend: [16, 18, 20, 20, 22, 24, 24, 26] },
    ],
    weeklySessions: [3, 2, 3, 3, 4, 3, 3, 3], history: history(7, 8600, 62),
    coachNote: 'Down 6 kg since joining. Knee-friendly exercise selection; daily step target 8,000.',
  },
  {
    id: 'm8', name: 'Hira Shahid', age: 23, sex: 'Female', heightCm: 165, weightKg: 59, targetWeightKg: 58,
    bodyFatPct: 22.8, goal: 'Improve Fitness', level: 'Beginner', activityLevel: 'Moderately Active',
    attendancePerWeek: 3, weeksTraining: 8, joined: 'Oct 2026', streakDays: 4, adherencePct: 79,
    measurements: { chestCm: 87, waistCm: 68, armCm: 27, thighCm: 54 },
    lifts: [
      { exercise: 'Goblet Squat', weightKg: 18, reps: 12, trend: [8, 10, 12, 12, 14, 16, 16, 18] },
      { exercise: 'One-Arm DB Row', weightKg: 14, reps: 12, trend: [6, 8, 8, 10, 10, 12, 12, 14] },
      { exercise: 'Dumbbell Press', weightKg: 12, reps: 10, trend: [5, 6, 8, 8, 10, 10, 10, 12] },
    ],
    weeklySessions: [2, 3, 3, 2, 3, 3, 4, 3], history: history(8, 3900, 50),
    coachNote: 'Building the habit first: same three days each week, technique before load.',
  },
  {
    id: 'm9', name: 'Hamza Sheikh', age: 28, sex: 'Male', heightCm: 180, weightKg: 85, targetWeightKg: 88,
    bodyFatPct: 14.6, goal: 'Get Stronger', level: 'Intermediate', activityLevel: 'Very Active',
    attendancePerWeek: 4, weeksTraining: 58, joined: 'Nov 2025', streakDays: 18, adherencePct: 90,
    measurements: { chestCm: 108, waistCm: 84, armCm: 40, thighCm: 63 },
    lifts: [
      { exercise: 'Squat', weightKg: 140, reps: 5, trend: [110, 115, 122.5, 127.5, 130, 135, 137.5, 140] },
      { exercise: 'Bench Press', weightKg: 100, reps: 6, trend: [80, 85, 87.5, 90, 92.5, 95, 97.5, 100] },
      { exercise: 'Overhead Press', weightKg: 62.5, reps: 5, trend: [45, 50, 52.5, 55, 57.5, 57.5, 60, 62.5] },
    ],
    weeklySessions: [4, 5, 4, 4, 5, 4, 4, 5], history: history(9, 11800, 76),
    coachNote: 'Overhead press is his standout lift. Add close-grip bench as a triceps builder.',
  },
  {
    id: 'm10', name: 'Mahnoor Fatima', age: 30, sex: 'Female', heightCm: 162, weightKg: 72, targetWeightKg: 64,
    bodyFatPct: 31.2, goal: 'Lose Fat', level: 'Beginner', activityLevel: 'Sedentary',
    attendancePerWeek: 2, weeksTraining: 5, joined: 'Nov 2026', streakDays: 2, adherencePct: 64,
    measurements: { chestCm: 98, waistCm: 86, armCm: 32, thighCm: 60 },
    lifts: [
      { exercise: 'Leg Press', weightKg: 70, reps: 12, trend: [40, 45, 50, 55, 60, 60, 65, 70] },
      { exercise: 'Lat Pulldown', weightKg: 30, reps: 12, trend: [15, 18, 20, 22.5, 25, 25, 27.5, 30] },
      { exercise: 'Goblet Squat', weightKg: 12, reps: 10, trend: [5, 6, 8, 8, 10, 10, 10, 12] },
    ],
    weeklySessions: [2, 1, 2, 2, 3, 2, 2, 3], history: history(10, 3400, 46),
    coachNote: 'New member — confidence is the goal for month one. Low-impact conditioning only.',
  },
  {
    id: 'm11', name: 'Danish Iqbal', age: 25, sex: 'Male', heightCm: 171, weightKg: 70, targetWeightKg: 75,
    bodyFatPct: 12.9, goal: 'Build Muscle', level: 'Advanced', activityLevel: 'Athlete',
    attendancePerWeek: 6, weeksTraining: 120, joined: 'Aug 2024', streakDays: 30, adherencePct: 96,
    measurements: { chestCm: 102, waistCm: 76, armCm: 39, thighCm: 59 },
    lifts: [
      { exercise: 'Bench Press', weightKg: 105, reps: 8, trend: [90, 92.5, 95, 97.5, 100, 100, 102.5, 105] },
      { exercise: 'Barbell Row', weightKg: 95, reps: 8, trend: [75, 80, 82.5, 85, 87.5, 90, 92.5, 95] },
      { exercise: 'Squat', weightKg: 130, reps: 8, trend: [105, 110, 115, 117.5, 122.5, 125, 127.5, 130] },
    ],
    weeklySessions: [6, 5, 6, 6, 5, 6, 6, 6], history: history(11, 12600, 80),
    coachNote: 'Competitive bodybuilding prep next year. Current block: back width emphasis.',
  },
  {
    id: 'm12', name: 'Zainab Tariq', age: 26, sex: 'Female', heightCm: 169, weightKg: 66, targetWeightKg: 66,
    bodyFatPct: 20.4, goal: 'Improve Fitness', level: 'Advanced', activityLevel: 'Athlete',
    attendancePerWeek: 5, weeksTraining: 84, joined: 'Apr 2025', streakDays: 24, adherencePct: 93,
    measurements: { chestCm: 92, waistCm: 68, armCm: 30, thighCm: 57 },
    lifts: [
      { exercise: 'Deadlift', weightKg: 120, reps: 5, trend: [95, 100, 105, 107.5, 112.5, 115, 117.5, 120] },
      { exercise: 'Pull-Up', weightKg: 10, reps: 6, trend: [0, 0, 2.5, 2.5, 5, 5, 7.5, 10] },
      { exercise: 'Overhead Press', weightKg: 42.5, reps: 6, trend: [30, 32.5, 35, 35, 37.5, 40, 40, 42.5] },
    ],
    weeklySessions: [5, 4, 5, 5, 5, 4, 5, 5], history: history(12, 9200, 72),
    coachNote: 'Hybrid athlete — lifting plus 5 km runs. Keep lower-body volume moderate in race weeks.',
  },
]

export const ACTIVITY_FEED: ActivityItem[] = [
  { id: 'a1', memberName: 'Ali Hassan', action: 'hit a new deadlift PR', detail: '210 kg × 3 — top set up 20 kg in 8 logs', timeAgo: '2h ago', kind: 'pr' },
  { id: 'a2', memberName: 'Ayesha Malik', action: 'completed Legs day', detail: 'Hip thrust 95 kg × 10 · 66 min · RPE 8', timeAgo: '4h ago', kind: 'session' },
  { id: 'a3', memberName: 'Sara Khan', action: 'reached a 6-day streak', detail: 'Longest streak since joining in September', timeAgo: '6h ago', kind: 'milestone' },
  { id: 'a4', memberName: 'Ahmed Raza', action: 'saved a new plan', detail: 'Push/Pull/Legs · 4 days/week · Build Muscle', timeAgo: 'Yesterday', kind: 'plan' },
  { id: 'a5', memberName: 'Bilal Ahmed', action: 'updated nutrition targets', detail: 'Deficit adjusted after 6 kg loss — protein held at 200 g', timeAgo: 'Yesterday', kind: 'nutrition' },
  { id: 'a6', memberName: 'Zainab Tariq', action: 'hit a weighted pull-up PR', detail: '+10 kg × 6 — first double-digit added load', timeAgo: '2 days ago', kind: 'pr' },
  { id: 'a7', memberName: 'Danish Iqbal', action: 'reached a 30-day streak', detail: '6 sessions/week at 96% adherence', timeAgo: '2 days ago', kind: 'milestone' },
  { id: 'a8', memberName: 'Fatima Noor', action: 'completed Upper Body day', detail: 'Overhead press 30 kg × 8 · 58 min · RPE 7.5', timeAgo: '3 days ago', kind: 'session' },
]
