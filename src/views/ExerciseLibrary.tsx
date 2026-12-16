import { useMemo, useState } from 'react'
import { EXERCISES, MUSCLE_GROUPS } from '../data/exercises'
import { MEMBERS } from '../data/members'
import type { Equipment, Exercise, Level } from '../types'
import { Avatar, EmptyState, Modal, Pill, useToast } from '../components/ui'

const MUSCLE_ICON: Record<string, string> = {
  Chest: '🫁', Back: '🦋', Shoulders: '🎽', Arms: '💪', Legs: '🦵',
  Glutes: '🍑', Core: '🧱', 'Full Body': '🏋️', Conditioning: '❤️‍🔥',
}
type SortKey = 'name' | 'difficulty' | 'muscle'
const LEVEL_ORDER: Record<Level, number> = { Beginner: 0, Intermediate: 1, Advanced: 2 }

export default function ExerciseLibrary({ goBuilder }: { goBuilder: () => void }) {
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<string>('All')
  const [equipment, setEquipment] = useState<'All' | Equipment>('All')
  const [difficulty, setDifficulty] = useState<'All' | Level>('All')
  const [sort, setSort] = useState<SortKey>('name')
  const [selected, setSelected] = useState<Exercise | null>(null)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = EXERCISES.filter((e) =>
      (muscle === 'All' || e.primaryMuscle === muscle) &&
      (equipment === 'All' || e.equipment.includes(equipment)) &&
      (difficulty === 'All' || e.difficulty === difficulty) &&
      (q === '' || e.name.toLowerCase().includes(q) || e.primaryMuscle.toLowerCase().includes(q) ||
        e.secondaryMuscles.some((s) => s.toLowerCase().includes(q))))
    const by: Record<SortKey, (a: Exercise, b: Exercise) => number> = {
      name: (a, b) => a.name.localeCompare(b.name),
      difficulty: (a, b) => LEVEL_ORDER[a.difficulty] - LEVEL_ORDER[b.difficulty] || a.name.localeCompare(b.name),
      muscle: (a, b) => a.primaryMuscle.localeCompare(b.primaryMuscle) || a.name.localeCompare(b.name),
    }
    return [...filtered].sort(by[sort])
  }, [query, muscle, equipment, difficulty, sort])

  const clear = () => { setQuery(''); setMuscle('All'); setEquipment('All'); setDifficulty('All') }
  const trackedBy = (name: string) => MEMBERS.filter((m) => m.lifts.some((l) => l.exercise === name))

  return (
    <div className="view">
      <div className="view-head">
        <div>
          <h1>Exercise Library</h1>
          <p className="muted">{EXERCISES.length} movements with muscle targets, equipment needs and coaching cues.</p>
        </div>
        <button className="btn btn-primary" onClick={goBuilder}>⚡ Build a plan with these</button>
      </div>

      <div className="card toolbar-card">
        <div className="toolbar">
          <label className="search-box">
            <span aria-hidden="true">🔍</span>
            <input type="search" placeholder="Search exercises or muscles…" value={query}
              onChange={(e) => setQuery(e.target.value)} aria-label="Search exercises" />
          </label>
          <label className="filter-field">Equipment
            <select value={equipment} onChange={(e) => setEquipment(e.target.value as 'All' | Equipment)}>
              <option>All</option><option>Full Gym</option><option>Dumbbells Only</option><option>Bodyweight</option>
            </select>
          </label>
          <label className="filter-field">Difficulty
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'All' | Level)}>
              <option>All</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </label>
          <label className="filter-field">Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="name">Name A–Z</option>
              <option value="muscle">Muscle group</option>
              <option value="difficulty">Difficulty</option>
            </select>
          </label>
        </div>
        <div className="chip-row" role="group" aria-label="Filter by muscle group">
          {MUSCLE_GROUPS.map((g) => (
            <button key={g} className={`filter-chip ${muscle === g ? 'chip-active' : ''}`} onClick={() => setMuscle(g)}>
              {g !== 'All' && <span aria-hidden="true">{MUSCLE_ICON[g]} </span>}{g}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card">
          <EmptyState icon="🔍" title="No exercises match those filters"
            body="Try widening the equipment or difficulty filters, or search for a muscle group like “back”."
            action={<button className="btn btn-ghost" onClick={clear}>Clear all filters</button>} />
        </div>
      ) : (
        <>
          <p className="muted small">Showing {rows.length} of {EXERCISES.length} exercises</p>
          <div className="grid grid3">
            {rows.map((e) => (
              <button key={e.id} className="card exercise-card" onClick={() => setSelected(e)}>
                <div className="exercise-card-top">
                  <span className="exercise-icon" aria-hidden="true">{MUSCLE_ICON[e.primaryMuscle]}</span>
                  <Pill>{e.difficulty}</Pill>
                </div>
                <h3>{e.name}</h3>
                <p className="muted small exercise-desc">{e.description}</p>
                <div className="pill-row">
                  <Pill tone="pill-amber">{e.primaryMuscle}</Pill>
                  <Pill tone="pill-grey">{e.mechanic}</Pill>
                  {e.equipment.map((eq) => <Pill key={eq} tone="pill-blue">{eq}</Pill>)}
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {selected && (
        <Modal title={`${MUSCLE_ICON[selected.primaryMuscle]} ${selected.name}`}
          subtitle={`${selected.primaryMuscle} · ${selected.mechanic} · ${selected.difficulty}`}
          onClose={() => setSelected(null)}>
          <p style={{ lineHeight: 1.65 }}>{selected.description}</p>
          <div className="detail-grid">
            <div>
              <h4>Primary muscle</h4>
              <Pill tone="pill-amber">{selected.primaryMuscle}</Pill>
            </div>
            <div>
              <h4>Also works</h4>
              <div className="pill-row">
                {selected.secondaryMuscles.length > 0
                  ? selected.secondaryMuscles.map((s) => <Pill key={s} tone="pill-grey">{s}</Pill>)
                  : <span className="muted small">Pure isolation</span>}
              </div>
            </div>
            <div>
              <h4>Equipment</h4>
              <div className="pill-row">{selected.equipment.map((eq) => <Pill key={eq} tone="pill-blue">{eq}</Pill>)}</div>
            </div>
            <div>
              <h4>Difficulty</h4>
              <Pill>{selected.difficulty}</Pill>
            </div>
          </div>
          <h4 style={{ marginTop: 18 }}>Coaching cues</h4>
          <ul className="cues-list">
            {selected.cues.map((c) => <li key={c}>{c}</li>)}
          </ul>
          {trackedBy(selected.name).length > 0 && (
            <>
              <h4 style={{ marginTop: 18 }}>Members tracking this lift</h4>
              <ul className="tracked-list">
                {trackedBy(selected.name).map((m) => {
                  const lift = m.lifts.find((l) => l.exercise === selected.name)!
                  return (
                    <li key={m.id}>
                      <Avatar id={m.id} name={m.name} size={30} />
                      <strong>{m.name}</strong>
                      <span className="muted small">top set {lift.weightKg} kg × {lift.reps} · +{lift.trend[7] - lift.trend[0]} kg over 8 logs</span>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={() => setSelected(null)}>Close</button>
            <button className="btn btn-primary" onClick={() => {
              setSelected(null)
              toast('Added to your toolbox', `${selected.name} will be prioritised when it fits a member's split and equipment.`, 'info')
              goBuilder()
            }}>Use in Plan Builder</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
