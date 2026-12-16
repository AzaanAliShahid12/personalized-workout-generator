import { useEffect, useMemo, useState } from 'react'

type Goal = 'Build Muscle' | 'Lose Fat' | 'Get Stronger' | 'Improve Fitness'
type Level = 'Beginner' | 'Intermediate' | 'Advanced'
type Equipment = 'Full Gym' | 'Dumbbells Only' | 'Bodyweight'

interface Lift { exercise: string; weightKg: number; reps: number; trend: number[] }
interface Member {
  id: string; name: string; age: number; goal: Goal; level: Level
  attendancePerWeek: number; weeksTraining: number; lifts: Lift[]
}

const MEMBERS: Member[] = [
  { id: 'm1', name: 'Ahmed Raza', age: 26, goal: 'Build Muscle', level: 'Intermediate', attendancePerWeek: 4, weeksTraining: 32,
    lifts: [ { exercise: 'Bench Press', weightKg: 80, reps: 8, trend: [60, 65, 70, 72.5, 77.5, 80] },
             { exercise: 'Squat', weightKg: 110, reps: 6, trend: [80, 90, 95, 100, 105, 110] },
             { exercise: 'Deadlift', weightKg: 140, reps: 5, trend: [100, 110, 120, 130, 135, 140] } ] },
  { id: 'm2', name: 'Sara Khan', age: 24, goal: 'Lose Fat', level: 'Beginner', attendancePerWeek: 3, weeksTraining: 10,
    lifts: [ { exercise: 'Goblet Squat', weightKg: 16, reps: 12, trend: [8, 10, 12, 12, 14, 16] },
             { exercise: 'Dumbbell Press', weightKg: 10, reps: 10, trend: [5, 6, 8, 8, 10, 10] },
             { exercise: 'Lat Pulldown', weightKg: 35, reps: 10, trend: [20, 25, 25, 30, 32.5, 35] } ] },
  { id: 'm3', name: 'Ali Hassan', age: 31, goal: 'Get Stronger', level: 'Advanced', attendancePerWeek: 5, weeksTraining: 96,
    lifts: [ { exercise: 'Bench Press', weightKg: 120, reps: 5, trend: [105, 110, 112.5, 115, 117.5, 120] },
             { exercise: 'Squat', weightKg: 170, reps: 4, trend: [150, 155, 160, 162.5, 167.5, 170] },
             { exercise: 'Deadlift', weightKg: 210, reps: 3, trend: [190, 195, 200, 202.5, 207.5, 210] } ] },
  { id: 'm4', name: 'Fatima Noor', age: 29, goal: 'Improve Fitness', level: 'Intermediate', attendancePerWeek: 3, weeksTraining: 24,
    lifts: [ { exercise: 'Romanian Deadlift', weightKg: 60, reps: 10, trend: [40, 45, 50, 52.5, 57.5, 60] },
             { exercise: 'Overhead Press', weightKg: 30, reps: 8, trend: [20, 22.5, 25, 25, 27.5, 30] },
             { exercise: 'Seated Row', weightKg: 45, reps: 10, trend: [30, 32.5, 35, 40, 42.5, 45] } ] },
  { id: 'm5', name: 'Usman Tariq', age: 22, goal: 'Build Muscle', level: 'Beginner', attendancePerWeek: 2, weeksTraining: 6,
    lifts: [ { exercise: 'Bench Press', weightKg: 40, reps: 10, trend: [25, 30, 32.5, 35, 37.5, 40] },
             { exercise: 'Leg Press', weightKg: 90, reps: 12, trend: [50, 60, 70, 75, 85, 90] },
             { exercise: 'Bicep Curl', weightKg: 12, reps: 12, trend: [6, 8, 8, 10, 10, 12] } ] },
]

interface ExercisePlan { name: string; sets: number; reps: string; load: string; why: string }
interface DayPlan { day: string; focus: string; exercises: ExercisePlan[] }

const LIBRARY: Record<string, Record<Equipment, string[]>> = {
  Push: { 'Full Gym': ['Bench Press', 'Overhead Press', 'Incline Dumbbell Press', 'Tricep Pushdown', 'Lateral Raise'],
          'Dumbbells Only': ['Dumbbell Press', 'Dumbbell Shoulder Press', 'Incline DB Fly', 'Overhead Tricep Extension', 'Lateral Raise'],
          'Bodyweight': ['Push-Up', 'Pike Push-Up', 'Diamond Push-Up', 'Chair Dip', 'Wall Handstand Hold'] },
  Pull: { 'Full Gym': ['Deadlift', 'Lat Pulldown', 'Seated Row', 'Face Pull', 'Bicep Curl'],
          'Dumbbells Only': ['Dumbbell Deadlift', 'One-Arm DB Row', 'Chest-Supported Row', 'Rear Delt Fly', 'Hammer Curl'],
          'Bodyweight': ['Inverted Row', 'Towel Row', 'Superman Pull', 'Reverse Snow Angel', 'Doorway Curl'] },
  Legs: { 'Full Gym': ['Squat', 'Leg Press', 'Romanian Deadlift', 'Leg Curl', 'Calf Raise'],
          'Dumbbells Only': ['Goblet Squat', 'Dumbbell Lunge', 'Romanian Deadlift', 'Glute Bridge', 'Standing Calf Raise'],
          'Bodyweight': ['Bodyweight Squat', 'Reverse Lunge', 'Glute Bridge', 'Nordic Curl (assisted)', 'Calf Raise'] },
  'Full Body': { 'Full Gym': ['Squat', 'Bench Press', 'Seated Row', 'Romanian Deadlift', 'Plank'],
          'Dumbbells Only': ['Goblet Squat', 'Dumbbell Press', 'One-Arm DB Row', 'Romanian Deadlift', 'Dead Bug'],
          'Bodyweight': ['Bodyweight Squat', 'Push-Up', 'Inverted Row', 'Glute Bridge', 'Plank'] },
  'Upper Body': { 'Full Gym': ['Bench Press', 'Lat Pulldown', 'Overhead Press', 'Seated Row', 'Bicep Curl'],
          'Dumbbells Only': ['Dumbbell Press', 'One-Arm DB Row', 'Dumbbell Shoulder Press', 'Rear Delt Fly', 'Hammer Curl'],
          'Bodyweight': ['Push-Up', 'Inverted Row', 'Pike Push-Up', 'Diamond Push-Up', 'Superman Pull'] },
  Conditioning: { 'Full Gym': ['Treadmill Intervals', 'Rowing Machine', 'Kettlebell Swing', 'Battle Ropes', 'Sled Push'],
          'Dumbbells Only': ['DB Thruster', 'DB Snatch', 'Farmer Carry', 'Burpee', 'Mountain Climber'],
          'Bodyweight': ['Burpee', 'Mountain Climber', 'Jump Squat', 'High Knees', 'Bear Crawl'] },
}

const SPLITS: Record<number, string[]> = {
  2: ['Full Body', 'Full Body'],
  3: ['Push', 'Pull', 'Legs'],
  4: ['Upper Body', 'Legs', 'Push', 'Pull'],
  5: ['Push', 'Pull', 'Legs', 'Upper Body', 'Conditioning'],
  6: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'],
}

function scheme(goal: Goal, level: Level) {
  const base = level === 'Beginner' ? 3 : level === 'Intermediate' ? 4 : 5
  switch (goal) {
    case 'Build Muscle': return { sets: base, reps: '8–12', rest: '60–90s', pct: 0.72 }
    case 'Lose Fat': return { sets: base, reps: '12–15', rest: '30–45s', pct: 0.6 }
    case 'Get Stronger': return { sets: base + 1, reps: '3–6', rest: '2–3 min', pct: 0.85 }
    case 'Improve Fitness': return { sets: base, reps: '10–15', rest: '45–60s', pct: 0.65 }
  }
}

function generate(member: Member, goal: Goal, level: Level, days: number, equipment: Equipment, seed: number): DayPlan[] {
  const s = scheme(goal, level)
  const split = SPLITS[days]
  return split.map((focus, i) => {
    const pool = LIBRARY[focus][equipment]
    const rotated = pool.map((_, j) => pool[(j + seed) % pool.length])
    return {
      day: `Day ${i + 1}`, focus,
      exercises: rotated.map((name) => {
        const known = member.lifts.find((l) => l.exercise === name)
        let load = 'Bodyweight / RPE 7'
        let why: string
        if (known) {
          const target = Math.round((known.weightKg * s.pct) / 2.5) * 2.5
          const gain = known.trend[known.trend.length - 1] - known.trend[0]
          load = `${target} kg`
          why = `Based on your last logged ${name}: ${known.weightKg} kg × ${known.reps}. Working weight set to ${Math.round(s.pct * 100)}% for ${goal.toLowerCase()}. You have added ${gain} kg on this lift over the last 6 logs, so progression is working — add 2.5 kg when all sets hit the top of the rep range.`
        } else if (equipment === 'Bodyweight') {
          why = `No logged history for ${name}, so effort is capped at RPE 7 (about 3 reps left in the tank) while technique is built.`
        } else {
          load = 'Start light, RPE 7'
          why = `No logged history for ${name} yet. First week is calibration: pick a weight that leaves ~3 reps in reserve, log it, and next week's plan will use your real numbers.`
        }
        return { name, sets: s.sets, reps: s.reps, load, why }
      }),
    }
  })
}

export default function App() {
  const [memberId, setMemberId] = useState('m1')
  const member = MEMBERS.find((m) => m.id === memberId)!
  const [goal, setGoal] = useState<Goal>(member.goal)
  const [level, setLevel] = useState<Level>(member.level)
  const [days, setDays] = useState(4)
  const [equipment, setEquipment] = useState<Equipment>('Full Gym')
  const [seed, setSeed] = useState(0)
  const [plan, setPlan] = useState<DayPlan[] | null>(null)
  const [saved, setSaved] = useState<string[]>(() => JSON.parse(localStorage.getItem('pwg-saved') || '[]'))
  const [toast, setToast] = useState('')

  useEffect(() => { setGoal(member.goal); setLevel(member.level); setPlan(null) }, [memberId]) // eslint-disable-line
  useEffect(() => { localStorage.setItem('pwg-saved', JSON.stringify(saved)) }, [saved])

  const adherence = Math.min(100, Math.round((member.attendancePerWeek / days) * 100))
  const totalVolume = useMemo(() => member.lifts.reduce((a, l) => a + l.weightKg * l.reps, 0), [member])

  const run = (newSeed: number) => { setSeed(newSeed); setPlan(generate(member, goal, level, days, equipment, newSeed)) }
  const save = () => {
    const label = `${member.name} — ${goal}, ${days} days/week, ${equipment} (${new Date().toLocaleDateString()})`
    setSaved([label, ...saved]); setToast('Plan saved to this browser.'); setTimeout(() => setToast(''), 3000)
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>🏋️ Personalized Workout Generator</h1>
          <div className="sub">Weekly training plans built from each member's goals and logged performance</div>
        </div>
        <span className="badge">DEMO · SIMULATED DATA</span>
      </div>
      <div className="wrap">
        {toast && <div className="toast">{toast}</div>}
        <div className="note" style={{ marginBottom: 18 }}>
          Demo note: members and performance history are seeded sample data stored in the browser. Plans are produced by a
          transparent rule-based generator (goal/level schemes + percentage-of-logged-weight progression) — no real AI/ML
          model and no Supabase backend is connected.
        </div>

        <div className="grid grid2">
          <div className="card">
            <h2>1. Choose member</h2>
            <label>Member</label>
            <select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              {MEMBERS.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.goal}, {m.level}</option>)}
            </select>
            <div className="grid grid3 mt">
              <div><div className="stat">{member.attendancePerWeek}×</div><div className="stat-label">Visits / week</div></div>
              <div><div className="stat">{member.weeksTraining}</div><div className="stat-label">Weeks training</div></div>
              <div><div className="stat">{totalVolume.toLocaleString()}</div><div className="stat-label">Top-set volume (kg)</div></div>
            </div>
            <h3 className="mt">Past performance (last 6 logs)</h3>
            {member.lifts.map((l) => {
              const max = Math.max(...l.trend)
              return (
                <div key={l.exercise} style={{ marginBottom: 12 }}>
                  <div className="row"><span>{l.exercise}</span><strong>{l.weightKg} kg × {l.reps}</strong></div>
                  <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 44, marginTop: 6 }}>
                    {l.trend.map((v, i) => (
                      <div key={i} title={`${v} kg`} style={{ flex: 1, height: `${(v / max) * 100}%`, background: i === l.trend.length - 1 ? '#f59e0b' : '#39406a', borderRadius: 4 }} />
                    ))}
                  </div>
                  <div className="muted">{l.trend.join(' → ')} kg</div>
                </div>
              )
            })}
          </div>

          <div className="card">
            <h2>2. Plan settings</h2>
            <label>Goal</label>
            <select value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              {(['Build Muscle', 'Lose Fat', 'Get Stronger', 'Improve Fitness'] as Goal[]).map((g) => <option key={g}>{g}</option>)}
            </select>
            <label>Experience level</label>
            <select value={level} onChange={(e) => setLevel(e.target.value as Level)}>
              {(['Beginner', 'Intermediate', 'Advanced'] as Level[]).map((g) => <option key={g}>{g}</option>)}
            </select>
            <label>Days per week: {days}</label>
            <input type="range" min={2} max={6} value={days} onChange={(e) => setDays(Number(e.target.value))} />
            <div className="muted">Split: {SPLITS[days].join(' · ')}</div>
            <label>Equipment</label>
            <select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
              {(['Full Gym', 'Dumbbells Only', 'Bodyweight'] as Equipment[]).map((g) => <option key={g}>{g}</option>)}
            </select>
            <div className="mt">
              <div className="row"><span>Attendance vs plan</span><strong>{adherence}%</strong></div>
              <div className="bar"><div style={{ width: `${adherence}%` }} /></div>
              <div className="muted" style={{ marginTop: 6 }}>
                {member.name.split(' ')[0]} currently attends {member.attendancePerWeek}×/week.
                {adherence < 100 ? ' This plan asks for more days than their current habit — consider starting lower and building up.' : ' This plan matches their current attendance habit.'}
              </div>
            </div>
            <button onClick={() => run(seed)}>Generate weekly plan</button>
            {plan && <button className="ghost" style={{ marginLeft: 10 }} onClick={() => run(seed + 1)}>↻ Regenerate (vary exercises)</button>}
          </div>
        </div>

        {plan && (
          <>
            <div className="row mt" style={{ marginBottom: 4 }}>
              <h2 style={{ fontSize: 20 }}>{member.name}'s week — {goal}, {level}, {equipment}</h2>
              <button className="small" onClick={save}>Save plan</button>
            </div>
            <p className="muted" style={{ marginBottom: 14 }}>
              Scheme: {scheme(goal, level).sets} sets × {scheme(goal, level).reps} reps, rest {scheme(goal, level).rest} between sets.
              Progressive overload rule: add 2.5 kg (or 1 rep) whenever every set reaches the top of the rep range.
            </p>
            <div className="grid grid2">
              {plan.map((d) => (
                <div className="card" key={d.day + d.focus}>
                  <h2>{d.day} — {d.focus}</h2>
                  <table>
                    <thead><tr><th>Exercise</th><th>Sets × Reps</th><th>Load</th></tr></thead>
                    <tbody>
                      {d.exercises.map((e) => (
                        <tr key={e.name}><td><strong>{e.name}</strong><div className="muted" style={{ marginTop: 4 }}>{e.why}</div></td>
                        <td>{e.sets} × {e.reps}</td><td>{e.load}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </>
        )}

        {saved.length > 0 && (
          <div className="card mt">
            <h2>Saved plans (this browser)</h2>
            {saved.map((s, i) => <div key={i} className="row" style={{ padding: '6px 0' }}><span>{s}</span>
              <button className="ghost small" onClick={() => setSaved(saved.filter((_, j) => j !== i))}>Delete</button></div>)}
          </div>
        )}
      </div>
      <footer>Personalized Workout Generator — demo project by Azaan Ali Shahid · React + TypeScript + Vite · seeded demo data, rule-based plan logic</footer>
    </>
  )
}
