import { useMemo, useRef, useState } from 'react'
import { MEMBERS } from '../data/members'
import type { DayPlan, Equipment, Goal, Level, SavedPlan } from '../types'
import { TEMPLATES, alternativesFor, generatePlan, nutritionTargets, scheme } from '../lib/engine'
import { Avatar, CardHead, EmptyState, Modal, Pill, ProgressBar, useToast } from '../components/ui'
import { DayCard, NutritionCard, PlanSummaryPills, PrintSheet, WeeklyCalendar } from '../components/plan'

const GOALS: Goal[] = ['Build Muscle', 'Lose Fat', 'Get Stronger', 'Improve Fitness']
const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced']
const EQUIPMENT: Equipment[] = ['Full Gym', 'Dumbbells Only', 'Bodyweight']

export default function PlanBuilder({ initialMemberId, initialPlan, onSave, goSaved }: {
  initialMemberId: string
  initialPlan: SavedPlan | null
  onSave: (plan: SavedPlan) => void
  goSaved: () => void
}) {
  const toast = useToast()
  const startMember = MEMBERS.find((m) => m.id === (initialPlan?.memberId ?? initialMemberId)) ?? MEMBERS[0]
  const [memberId, setMemberId] = useState(startMember.id)
  const member = MEMBERS.find((m) => m.id === memberId) ?? MEMBERS[0]
  const [goal, setGoal] = useState<Goal>(initialPlan?.goal ?? startMember.goal)
  const [level, setLevel] = useState<Level>(initialPlan?.level ?? startMember.level)
  const [equipment, setEquipment] = useState<Equipment>(initialPlan?.equipment ?? 'Full Gym')
  const [templateId, setTemplateId] = useState(initialPlan?.templateId ?? 'ppl-upper')
  const template = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0]
  const dayOptions = Object.keys(template.schedules).map(Number).sort((a, b) => a - b)
  const [days, setDays] = useState(initialPlan?.daysPerWeek ?? 4)
  const effectiveDays = dayOptions.includes(days) ? days : dayOptions[dayOptions.length - 1]
  const [minutes, setMinutes] = useState(60)
  const [seed, setSeed] = useState(0)
  const [plan, setPlan] = useState<DayPlan[] | null>(initialPlan?.days ?? null)
  const [printOpen, setPrintOpen] = useState(false)
  const planRef = useRef<HTMLDivElement>(null)

  const adherence = Math.min(100, Math.round((member.attendancePerWeek / effectiveDays) * 100))
  const targets = useMemo(() => nutritionTargets(member, goal), [member, goal])
  const s = scheme(goal, level)

  const changeMember = (id: string) => {
    const m = MEMBERS.find((x) => x.id === id) ?? MEMBERS[0]
    setMemberId(id)
    setGoal(m.goal)
    setLevel(m.level)
    setPlan(null)
  }

  const generate = (newSeed: number) => {
    setSeed(newSeed)
    setPlan(generatePlan({ member, goal, level, equipment, template, daysPerWeek: effectiveDays, sessionMinutes: minutes, seed: newSeed }))
    toast('Weekly plan generated', `${template.name} · ${effectiveDays} days · ${equipment} for ${member.name}.`, 'info')
    setTimeout(() => planRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }

  const swap = (day: DayPlan, exerciseName: string) => {
    if (!plan) return
    const alts = alternativesFor(day.focus, equipment, day.exercises.map((e) => e.name))
    if (alts.length === 0) {
      toast('No alternative available', `Every ${day.focus} exercise for ${equipment} is already in this day.`, 'info')
      return
    }
    const replacement = alts[Math.floor(Math.random() * alts.length)]
    setPlan(plan.map((d) => d !== day ? d : {
      ...d,
      exercises: d.exercises.map((e) => e.name !== exerciseName ? e : {
        ...e,
        name: replacement,
        load: equipment === 'Bodyweight' ? `Bodyweight · ${s.rpe}` : `Start light · ${s.rpe}`,
        why: `Swapped in for ${exerciseName} — same ${day.focus.toLowerCase()} focus and ${equipment.toLowerCase()} setup. Week one is calibration: pick a weight leaving ~3 reps in reserve and log it.`,
      }),
    }))
    toast('Exercise swapped', `${exerciseName} → ${replacement}.`, 'info')
  }

  const buildSaved = (): SavedPlan | null => {
    if (!plan) return null
    return {
      id: `plan-${Date.now()}`,
      title: `${member.name} — ${template.name} (${goal})`,
      memberId: member.id, memberName: member.name, goal, level, equipment,
      templateId: template.id, templateName: template.name, daysPerWeek: effectiveDays,
      createdAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      days: plan,
    }
  }

  const save = () => {
    const saved = buildSaved()
    if (!saved) return
    onSave(saved)
    toast('Plan saved', 'Find it any time under Saved Plans — it persists in this browser.')
  }

  const printPlan = buildSaved()

  return (
    <div className="view">
      <div className="view-head">
        <div>
          <h1>Plan Builder</h1>
          <p className="muted">Configure the member, goal and split — the rule-based engine does the programming.</p>
        </div>
        <span className="pill pill-amber">Rule-based generator · no AI/ML</span>
      </div>

      <div className="grid grid-builder">
        <div className="builder-main">
          <div className="card">
            <CardHead title="1 · Member" sub="Loads and explanations come from this member's logged performance" />
            <div className="member-picker" role="listbox" aria-label="Choose member">
              {MEMBERS.map((m) => (
                <button key={m.id} role="option" aria-selected={m.id === memberId}
                  className={`member-chip ${m.id === memberId ? 'chip-active' : ''}`}
                  onClick={() => changeMember(m.id)}>
                  <Avatar id={m.id} name={m.name} size={32} />
                  <span><strong>{m.name}</strong><span className="muted small block">{m.goal} · {m.level}</span></span>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <CardHead title="2 · Goal & constraints" sub="These set the set/rep scheme, rest periods and working-load percentage" />
            <div className="form-grid">
              <label className="field">Goal
                <select value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
                  {GOALS.map((g) => <option key={g}>{g}</option>)}
                </select>
              </label>
              <label className="field">Experience level
                <select value={level} onChange={(e) => setLevel(e.target.value as Level)}>
                  {LEVELS.map((g) => <option key={g}>{g}</option>)}
                </select>
              </label>
              <label className="field">Equipment
                <select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
                  {EQUIPMENT.map((g) => <option key={g}>{g}</option>)}
                </select>
              </label>
              <label className="field">Session length
                <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                  <option value={45}>45 minutes · 4 exercises</option>
                  <option value={60}>60 minutes · 5 exercises</option>
                  <option value={75}>75 minutes · 6 exercises</option>
                </select>
              </label>
            </div>
            <div className="scheme-strip">
              <span><strong>{s.sets} sets</strong> × {s.reps} reps</span>
              <span>Rest <strong>{s.rest}</strong></span>
              <span>Load <strong>{Math.round(s.pct * 100)}%</strong> of logged top set</span>
              <span>Effort <strong>{s.rpe}</strong></span>
            </div>
            <div style={{ marginTop: 16 }}>
              <div className="row">
                <span className="muted">Attendance vs plan ({member.attendancePerWeek}×/week now → {effectiveDays} days planned)</span>
                <strong>{adherence}%</strong>
              </div>
              <ProgressBar pct={adherence} color={adherence < 75 ? '#fb7185' : adherence < 100 ? '#f59e0b' : '#34d399'} />
              <p className="muted small" style={{ marginTop: 6 }}>
                {adherence < 100
                  ? `⚠️ This plan asks for more days than ${member.name.split(' ')[0]}'s current habit — consider starting lower and building up.`
                  : `✓ This plan matches ${member.name.split(' ')[0]}'s current attendance habit.`}
              </p>
            </div>
          </div>

          <div className="card">
            <CardHead title="3 · Split template" sub="How the training week is structured" />
            <div className="template-grid">
              {TEMPLATES.map((t) => (
                <button key={t.id} className={`template-card ${t.id === templateId ? 'template-active' : ''}`}
                  onClick={() => setTemplateId(t.id)} aria-pressed={t.id === templateId}>
                  <strong>{t.name}</strong>
                  <span className="muted small block">{t.tagline}</span>
                  <span className="muted small block">{t.bestFor}</span>
                  <span className="pill-row" style={{ marginTop: 8 }}>
                    {Object.keys(t.schedules).map((d) => <Pill key={d} tone="pill-grey">{d} days</Pill>)}
                  </span>
                </button>
              ))}
            </div>
            <div className="days-row">
              <span className="muted">Days per week</span>
              <div className="segmented" role="group" aria-label="Days per week">
                {dayOptions.map((d) => (
                  <button key={d} className={d === effectiveDays ? 'seg-active' : ''} onClick={() => setDays(d)}>{d} days</button>
                ))}
              </div>
              <span className="muted small">{template.schedules[effectiveDays].join(' · ')}</span>
            </div>
            <div className="builder-actions">
              <button className="btn btn-primary btn-lg" onClick={() => generate(seed)}>⚡ Generate weekly plan</button>
              {plan && <button className="btn btn-ghost btn-lg" onClick={() => generate(seed + 1)}>↻ Regenerate variation</button>}
            </div>
          </div>
        </div>

        <div className="builder-side">
          <NutritionCard member={member} targets={targets} goalLabel={goal.toLowerCase()} />
          <div className="card">
            <CardHead title="How loads are calculated" sub="Transparent rules, no black box" />
            <ol className="rules-list">
              <li>Goal + level pick the scheme: <strong>{s.sets} × {s.reps}</strong>, rest {s.rest}.</li>
              <li>Known lifts load at <strong>{Math.round(s.pct * 100)}%</strong> of the last logged top set, rounded to 2.5 kg.</li>
              <li>New lifts start as a calibration week at {s.rpe}.</li>
              <li>Hit the top of the rep range on every set → <strong>+2.5 kg</strong> next week.</li>
            </ol>
          </div>
        </div>
      </div>

      <div ref={planRef} className="scroll-anchor" />
      {plan ? (
        <>
          <div className="view-head" style={{ marginTop: 8 }}>
            <div>
              <h2 className="plan-title">{member.name}'s week — {template.name}</h2>
              {printPlan && <PlanSummaryPills plan={printPlan} />}
            </div>
            <div className="hero-actions">
              <button className="btn btn-ghost" onClick={() => setPrintOpen(true)}>🖨️ Print / export</button>
              <button className="btn btn-ghost" onClick={goSaved}>Saved plans</button>
              <button className="btn btn-primary" onClick={save}>💾 Save plan</button>
            </div>
          </div>

          <div className="card">
            <CardHead title="Weekly calendar" sub="Training and rest days across the week — select a day to preview it" />
            <WeeklyCalendar days={plan} />
          </div>

          <div className="grid grid2">
            {plan.map((d) => <DayCard key={d.day + d.focus} day={d} onSwap={swap} />)}
          </div>
          <p className="muted small">
            Tap any exercise name to see why it was chosen. Use ⇄ Swap to replace a movement with an alternative
            for the same focus and equipment.
          </p>
        </>
      ) : (
        <div className="card">
          <EmptyState icon="🗓️" title="No plan generated yet"
            body={`Choose a split template above and generate ${member.name.split(' ')[0]}'s week. Loads will be calculated from their logged top sets.`}
            action={<button className="btn btn-primary" onClick={() => generate(seed)}>⚡ Generate weekly plan</button>} />
        </div>
      )}

      {printOpen && printPlan && (
        <>
          <Modal title="Print / export plan" subtitle="A clean one-plan sheet with tick-boxes for the gym floor" wide onClose={() => setPrintOpen(false)}>
            <div className="print-preview">
              {printPlan.days.map((d) => (
                <div key={d.day + d.focus} className="print-preview-day">
                  <h3>{d.weekday} — {d.focus} <span className="muted small">≈{d.estimatedMinutes} min</span></h3>
                  <table className="table">
                    <thead><tr><th>Exercise</th><th>Sets × Reps</th><th>Load</th><th>Rest</th></tr></thead>
                    <tbody>
                      {d.exercises.map((e) => (
                        <tr key={e.name}><td>{e.name}</td><td>{e.sets} × {e.reps}</td><td>{e.load}</td><td>{e.rest}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
              <p className="muted small">Nutrition: {targets.calories.toLocaleString()} kcal · Protein {targets.proteinG} g · Carbs {targets.carbsG} g · Fat {targets.fatG} g</p>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setPrintOpen(false)}>Close</button>
              <button className="btn btn-primary" onClick={() => window.print()}>🖨️ Print / save as PDF</button>
            </div>
          </Modal>
          <PrintSheet plan={printPlan} member={member} targets={targets} />
        </>
      )}
    </div>
  )
}
