import { Fragment, useState } from 'react'
import type { DayPlan, Member, NutritionTargets, SavedPlan } from '../types'
import { ALL_WEEKDAYS } from '../lib/engine'
import { CardHead, Pill, ProgressBar } from './ui'

/** One training day: exercise table with expandable "why" explanations. */
export function DayCard({ day, onSwap }: {
  day: DayPlan
  onSwap?: (day: DayPlan, exerciseName: string) => void
}) {
  const [openWhy, setOpenWhy] = useState<string | null>(null)
  return (
    <div className="card day-card">
      <div className="day-card-head">
        <div>
          <div className="day-eyebrow">{day.day} · {day.weekday}</div>
          <h3>{day.focus}</h3>
        </div>
        <span className="pill pill-grey">≈ {day.estimatedMinutes} min</span>
      </div>
      <table className="table">
        <thead>
          <tr><th>Exercise</th><th>Sets × Reps</th><th>Load</th><th>Rest</th><th aria-label="Actions" /></tr>
        </thead>
        <tbody>
          {day.exercises.map((e) => (
            <Fragment key={e.name}>
              <tr>
                <td>
                  <button className="exercise-name" onClick={() => setOpenWhy(openWhy === e.name ? null : e.name)}
                    aria-expanded={openWhy === e.name} title="Why this exercise?">
                    {e.name} <span className="why-toggle">{openWhy === e.name ? '▾' : '▸'}</span>
                  </button>
                </td>
                <td className="nowrap">{e.sets} × {e.reps}</td>
                <td className="nowrap"><strong>{e.load}</strong></td>
                <td className="nowrap muted">{e.rest}</td>
                <td className="nowrap">
                  {onSwap && (
                    <button className="btn btn-ghost btn-xs" onClick={() => onSwap(day, e.name)} title={`Swap ${e.name} for an alternative`}>
                      ⇄ Swap
                    </button>
                  )}
                </td>
              </tr>
              {openWhy === e.name && (
                <tr key={`${e.name}-why`} className="why-row">
                  <td colSpan={5}><span className="why-label">Why this exercise?</span> {e.why}</td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Mon–Sun calendar strip showing training vs rest days. */
export function WeeklyCalendar({ days, onSelect }: {
  days: DayPlan[]
  onSelect?: (weekday: string) => void
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const byWeekday = new Map(days.map((d) => [d.weekday, d]))
  const active = selected ? byWeekday.get(selected) : days[0]
  return (
    <div>
      <div className="calendar">
        {ALL_WEEKDAYS.map((wd) => {
          const d = byWeekday.get(wd)
          const isActive = active?.weekday === wd
          return (
            <button key={wd} disabled={!d}
              className={`cal-day ${d ? 'cal-training' : 'cal-rest'} ${isActive ? 'cal-active' : ''}`}
              onClick={() => { setSelected(wd); onSelect?.(wd) }}
              aria-label={d ? `${wd}: ${d.focus}` : `${wd}: rest day`}>
              <span className="cal-weekday">{wd.slice(0, 3)}</span>
              {d ? (
                <>
                  <span className="cal-focus">{d.focus}</span>
                  <span className="cal-meta">{d.exercises.length} exercises · {d.estimatedMinutes}m</span>
                </>
              ) : (
                <span className="cal-rest-label">Rest</span>
              )}
            </button>
          )
        })}
      </div>
      {active && (
        <div className="cal-detail">
          <strong>{active.weekday} — {active.focus}:</strong>{' '}
          <span className="muted">{active.exercises.map((e) => e.name).join(' · ')}</span>
        </div>
      )}
    </div>
  )
}

/** Daily calorie + macro targets with a stacked macro bar. */
export function NutritionCard({ member, targets, goalLabel }: {
  member: Member; targets: NutritionTargets; goalLabel?: string
}) {
  const macros = [
    { label: 'Protein', grams: targets.proteinG, pct: targets.proteinPct, color: '#f59e0b', per: `${(targets.proteinG / member.weightKg).toFixed(1)} g/kg` },
    { label: 'Carbohydrates', grams: targets.carbsG, pct: targets.carbsPct, color: '#38bdf8', per: 'training fuel' },
    { label: 'Fat', grams: targets.fatG, pct: targets.fatPct, color: '#f472b6', per: 'hormone health' },
  ]
  return (
    <div className="card">
      <CardHead title="Nutrition targets" sub={`Daily targets for ${goalLabel ?? member.goal.toLowerCase()} · Mifflin–St Jeor equation`} />
      <div className="nutrition-hero">
        <div>
          <div className="nutrition-kcal">{targets.calories.toLocaleString()} <span>kcal / day</span></div>
          <div className="muted">BMR {targets.bmr.toLocaleString()} · TDEE {targets.tdee.toLocaleString()} kcal · {member.activityLevel}</div>
        </div>
        <span className="pill pill-grey">💧 {targets.waterL} L water/day</span>
      </div>
      <div className="macro-bar" role="img" aria-label={`Protein ${targets.proteinPct}%, carbs ${targets.carbsPct}%, fat ${targets.fatPct}%`}>
        {macros.map((m) => <div key={m.label} style={{ width: `${m.pct}%`, background: m.color }} />)}
      </div>
      <div className="macro-grid">
        {macros.map((m) => (
          <div key={m.label} className="macro-cell">
            <span className="legend-dot" style={{ background: m.color }} />
            <div>
              <strong>{m.grams} g</strong> <span className="muted">{m.label} · {m.pct}%</span>
              <div className="muted small">{m.per}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="note" style={{ marginTop: 14 }}>{targets.note}</p>
    </div>
  )
}

/** Weight-goal progress for a member profile. */
export function GoalProgress({ member }: { member: Member }) {
  const diff = member.targetWeightKg - member.weightKg
  const direction = diff > 0 ? 'gain' : diff < 0 ? 'lose' : 'maintain'
  // Assume the member started ~60% of the journey away from target.
  const journey = Math.abs(diff) / 0.4
  const pct = direction === 'maintain' ? 100 : Math.min(96, Math.round((1 - Math.abs(diff) / journey) * 100))
  return (
    <div>
      <div className="row">
        <span className="muted">Goal weight</span>
        <strong>{member.weightKg} kg → {member.targetWeightKg} kg</strong>
      </div>
      <ProgressBar pct={pct} color="#34d399" />
      <div className="muted small" style={{ marginTop: 6 }}>
        {direction === 'maintain'
          ? 'At goal weight — focus on performance and body composition.'
          : `${Math.abs(diff)} kg to ${direction} · roughly ${Math.max(4, Math.round(Math.abs(diff) / 0.4))} weeks at a sustainable pace.`}
      </div>
    </div>
  )
}

/**
 * Print-friendly sheet. Rendered (hidden on screen) whenever a plan is being
 * previewed; the print stylesheet shows only this block.
 */
export function PrintSheet({ plan, member, targets }: {
  plan: SavedPlan; member?: Member; targets?: NutritionTargets
}) {
  return (
    <div className="print-area" aria-hidden="true">
      <div className="print-head">
        <h1>🏋️ Personalized Workout Generator</h1>
        <p>{plan.title}</p>
        <p className="print-meta">
          {plan.memberName} · {plan.goal} · {plan.level} · {plan.templateName} · {plan.daysPerWeek} days/week · {plan.equipment} · Generated {plan.createdAt}
        </p>
      </div>
      {member && targets && (
        <p className="print-meta">
          Nutrition: {targets.calories.toLocaleString()} kcal/day · Protein {targets.proteinG} g · Carbs {targets.carbsG} g · Fat {targets.fatG} g · Water {targets.waterL} L
        </p>
      )}
      {plan.days.map((d) => (
        <div key={d.day + d.focus} className="print-day">
          <h2>{d.weekday} — {d.focus} <span>(≈{d.estimatedMinutes} min)</span></h2>
          <table>
            <thead><tr><th>#</th><th>Exercise</th><th>Sets × Reps</th><th>Load</th><th>Rest</th><th>✓ Done</th></tr></thead>
            <tbody>
              {d.exercises.map((e, i) => (
                <tr key={e.name}><td>{i + 1}</td><td>{e.name}</td><td>{e.sets} × {e.reps}</td><td>{e.load}</td><td>{e.rest}</td><td>☐</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <p className="print-foot">
        Progressive overload: add 2.5 kg (or 1 rep) whenever every set reaches the top of the rep range.
        Demo project by Azaan Ali Shahid — seeded simulated data, rule-based plan logic (no AI/ML).
      </p>
    </div>
  )
}

export function PlanSummaryPills({ plan }: { plan: SavedPlan }) {
  return (
    <div className="pill-row">
      <Pill>{plan.goal}</Pill>
      <Pill>{plan.level}</Pill>
      <Pill tone="pill-grey">{plan.templateName}</Pill>
      <Pill tone="pill-grey">{plan.daysPerWeek} days/week</Pill>
      <Pill tone="pill-grey">{plan.equipment}</Pill>
    </div>
  )
}
