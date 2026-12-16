import { useMemo, useState } from 'react'
import { MEMBERS } from '../data/members'
import type { Goal, Level, Member } from '../types'
import { bmi, bmiCategory, estimatedOneRepMax, nutritionTargets } from '../lib/engine'
import { LineChart, ProgressRing, Sparkline } from '../components/charts'
import { Avatar, CardHead, EmptyState, Pill, ProgressBar } from '../components/ui'
import { GoalProgress, NutritionCard } from '../components/plan'

type SortKey = 'name' | 'adherence' | 'weeks' | 'gain' | 'streak'

export default function Members({ selectedId, setSelectedId, buildFor }: {
  selectedId: string | null
  setSelectedId: (id: string | null) => void
  buildFor: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [goal, setGoal] = useState<'All' | Goal>('All')
  const [level, setLevel] = useState<'All' | Level>('All')
  const [sort, setSort] = useState<SortKey>('adherence')

  const rows = useMemo(() => {
    const gain = (m: Member) => m.lifts.reduce((a, l) => a + (l.trend[7] - l.trend[0]), 0)
    const filtered = MEMBERS.filter((m) =>
      (goal === 'All' || m.goal === goal) &&
      (level === 'All' || m.level === level) &&
      m.name.toLowerCase().includes(query.trim().toLowerCase()))
    const by: Record<SortKey, (a: Member, b: Member) => number> = {
      name: (a, b) => a.name.localeCompare(b.name),
      adherence: (a, b) => b.adherencePct - a.adherencePct,
      weeks: (a, b) => b.weeksTraining - a.weeksTraining,
      gain: (a, b) => gain(b) - gain(a),
      streak: (a, b) => b.streakDays - a.streakDays,
    }
    return [...filtered].sort(by[sort])
  }, [query, goal, level, sort])

  const selected = MEMBERS.find((m) => m.id === selectedId)
  if (selected) {
    return <MemberDetail member={selected} back={() => setSelectedId(null)} buildFor={buildFor} />
  }

  return (
    <div className="view">
      <div className="view-head">
        <div>
          <h1>Members</h1>
          <p className="muted">{MEMBERS.length} active members with logged performance, measurements and goals.</p>
        </div>
      </div>

      <div className="card toolbar-card">
        <div className="toolbar">
          <label className="search-box">
            <span aria-hidden="true">🔍</span>
            <input type="search" placeholder="Search members by name…" value={query}
              onChange={(e) => setQuery(e.target.value)} aria-label="Search members" />
          </label>
          <label className="filter-field">Goal
            <select value={goal} onChange={(e) => setGoal(e.target.value as 'All' | Goal)}>
              <option>All</option><option>Build Muscle</option><option>Lose Fat</option>
              <option>Get Stronger</option><option>Improve Fitness</option>
            </select>
          </label>
          <label className="filter-field">Level
            <select value={level} onChange={(e) => setLevel(e.target.value as 'All' | Level)}>
              <option>All</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </label>
          <label className="filter-field">Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="adherence">Adherence</option>
              <option value="gain">Strength gain</option>
              <option value="streak">Current streak</option>
              <option value="weeks">Weeks training</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <EmptyState icon="👥" title="No members match those filters"
            body="Try a different search term, or clear the goal and level filters."
            action={<button className="btn btn-ghost" onClick={() => { setQuery(''); setGoal('All'); setLevel('All') }}>Clear filters</button>} />
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr><th>Member</th><th>Goal</th><th>Level</th><th>Visits/week</th><th>Adherence</th><th>Streak</th><th>Top lift</th><th aria-label="Actions" /></tr>
              </thead>
              <tbody>
                {rows.map((m) => {
                  const top = m.lifts[0]
                  return (
                    <tr key={m.id} className="clickable" onClick={() => setSelectedId(m.id)}>
                      <td>
                        <span className="member-cell">
                          <Avatar id={m.id} name={m.name} />
                          <span><strong>{m.name}</strong><span className="muted small block">{m.age} yrs · {m.weightKg} kg · since {m.joined}</span></span>
                        </span>
                      </td>
                      <td><Pill>{m.goal}</Pill></td>
                      <td><Pill>{m.level}</Pill></td>
                      <td>{m.attendancePerWeek}×</td>
                      <td><span className="adherence-cell"><ProgressBar pct={m.adherencePct} color="#34d399" />{m.adherencePct}%</span></td>
                      <td>🔥 {m.streakDays}d</td>
                      <td><span className="trend-cell"><Sparkline data={top.trend} width={72} /><span className="muted small">{top.exercise} {top.weightKg}kg</span></span></td>
                      <td className="nowrap">
                        <button className="btn btn-ghost btn-xs" onClick={(e) => { e.stopPropagation(); buildFor(m.id) }}>Build plan</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted small" style={{ marginTop: 12 }}>Showing {rows.length} of {MEMBERS.length} members · click a row for the full profile.</p>
      </div>
    </div>
  )
}

function MemberDetail({ member: m, back, buildFor }: {
  member: Member; back: () => void; buildFor: (id: string) => void
}) {
  const [liftIdx, setLiftIdx] = useState(0)
  const lift = m.lifts[liftIdx]
  const targets = nutritionTargets(m)
  const bmiValue = bmi(m)
  const totalVolume = m.history.reduce((a, s) => a + s.volumeKg, 0)

  return (
    <div className="view">
      <button className="btn btn-ghost btn-sm back-btn" onClick={back}>← All members</button>

      <div className="card profile-head">
        <Avatar id={m.id} name={m.name} size={72} />
        <div className="profile-title">
          <h1>{m.name}</h1>
          <div className="pill-row">
            <Pill>{m.goal}</Pill><Pill>{m.level}</Pill>
            <Pill tone="pill-grey">{m.age} years · {m.sex}</Pill>
            <Pill tone="pill-grey">Member since {m.joined}</Pill>
            <Pill tone="pill-grey">🔥 {m.streakDays}-day streak</Pill>
          </div>
          <p className="muted coach-note">“{m.coachNote}” — Coach note</p>
        </div>
        <div className="profile-side">
          <ProgressRing pct={m.adherencePct} label="Adherence" />
          <div className="muted small">adherence</div>
          <button className="btn btn-primary" onClick={() => buildFor(m.id)}>⚡ Build plan</button>
        </div>
      </div>

      <div className="grid grid4">
        <div className="card mini-stat"><div className="stat-value">{m.weightKg} kg</div><div className="stat-label">Body weight · {m.heightCm} cm</div></div>
        <div className="card mini-stat"><div className="stat-value">{bmiValue}</div><div className="stat-label">BMI · {bmiCategory(bmiValue)}</div></div>
        <div className="card mini-stat"><div className="stat-value">{m.bodyFatPct}%</div><div className="stat-label">Body fat</div></div>
        <div className="card mini-stat"><div className="stat-value">{m.weeksTraining}</div><div className="stat-label">Weeks training · {m.attendancePerWeek}×/week</div></div>
      </div>

      <div className="grid grid-2-1">
        <div className="card">
          <CardHead title="Lift progression" sub="Top-set weight over the last 8 logged sessions"
            action={
              <div className="segmented" role="tablist" aria-label="Choose lift">
                {m.lifts.map((l, i) => (
                  <button key={l.exercise} role="tab" aria-selected={i === liftIdx}
                    className={i === liftIdx ? 'seg-active' : ''} onClick={() => setLiftIdx(i)}>
                    {l.exercise}
                  </button>
                ))}
              </div>
            } />
          <LineChart data={lift.trend} labels={lift.trend.map((_, i) => `Log ${i + 1}`)} />
          <div className="lift-summary">
            <div><span className="muted small block">Current top set</span><strong>{lift.weightKg} kg × {lift.reps}</strong></div>
            <div><span className="muted small block">Estimated 1RM (Epley)</span><strong>{estimatedOneRepMax(lift.weightKg, lift.reps)} kg</strong></div>
            <div><span className="muted small block">Gain over 8 logs</span><strong className="text-green">+{lift.trend[7] - lift.trend[0]} kg</strong></div>
            <div><span className="muted small block">Next target</span><strong>{lift.weightKg + 2.5} kg × {lift.reps}</strong></div>
          </div>
        </div>

        <div className="card">
          <CardHead title="Measurements & goal" sub="Latest body measurements" />
          <dl className="measure-list">
            <div><dt>Chest</dt><dd>{m.measurements.chestCm} cm</dd></div>
            <div><dt>Waist</dt><dd>{m.measurements.waistCm} cm</dd></div>
            <div><dt>Arm</dt><dd>{m.measurements.armCm} cm</dd></div>
            <div><dt>Thigh</dt><dd>{m.measurements.thighCm} cm</dd></div>
            <div><dt>Activity level</dt><dd>{m.activityLevel}</dd></div>
          </dl>
          <div style={{ marginTop: 16 }}><GoalProgress member={m} /></div>
        </div>
      </div>

      <div className="grid grid-2-1">
        <NutritionCard member={m} targets={targets} />
        <div className="card">
          <CardHead title="Tracked lifts" sub="Logged top sets used by the generator" />
          <ul className="lift-list">
            {m.lifts.map((l, i) => (
              <li key={l.exercise} className={i === liftIdx ? 'lift-active' : ''}>
                <button onClick={() => setLiftIdx(i)}>
                  <span><strong>{l.exercise}</strong><span className="muted small block">{l.trend.join(' → ')} kg</span></span>
                  <Sparkline data={l.trend} width={76} />
                  <strong>{l.weightKg} kg × {l.reps}</strong>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card">
        <CardHead title="Training history" sub={`Last ${m.history.length} sessions · ${(totalVolume / 1000).toFixed(1)} tonnes total volume`} />
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Date</th><th>Focus</th><th>Duration</th><th>Volume</th><th>Avg. RPE</th><th>Intensity</th></tr></thead>
            <tbody>
              {m.history.map((s, i) => (
                <tr key={i}>
                  <td>{s.date}</td>
                  <td><Pill tone="pill-grey">{s.focus}</Pill></td>
                  <td>{s.durationMin} min</td>
                  <td>{s.volumeKg.toLocaleString()} kg</td>
                  <td>{s.rpe.toFixed(1)} / 10</td>
                  <td><span className="adherence-cell"><ProgressBar pct={s.rpe * 10} color={s.rpe >= 8.5 ? '#fb7185' : s.rpe >= 7.5 ? '#f59e0b' : '#34d399'} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
