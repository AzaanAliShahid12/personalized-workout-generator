import { useEffect, useState } from 'react'
import { MEMBERS } from './data/members'
import type { SavedPlan, View } from './types'
import { TEMPLATES, generatePlan } from './lib/engine'
import { ToastProvider } from './components/ui'
import Dashboard from './views/Dashboard'
import Members from './views/Members'
import PlanBuilder from './views/PlanBuilder'
import ExerciseLibrary from './views/ExerciseLibrary'
import SavedPlans from './views/SavedPlans'

const STORAGE_KEY = 'pwg-saved-plans-v2'

/** Two sample plans so first-time visitors see what a saved plan looks like. */
function seedPlans(): SavedPlan[] {
  const make = (memberId: string, templateId: string, days: number, equipment: SavedPlan['equipment'], seed: number): SavedPlan => {
    const member = MEMBERS.find((m) => m.id === memberId)!
    const template = TEMPLATES.find((t) => t.id === templateId)!
    return {
      id: `seed-${memberId}-${templateId}`,
      title: `${member.name} — ${template.name} (${member.goal})`,
      memberId: member.id, memberName: member.name,
      goal: member.goal, level: member.level, equipment,
      templateId: template.id, templateName: template.name, daysPerWeek: days,
      createdAt: '14 Dec 2026', seeded: true,
      days: generatePlan({ member, goal: member.goal, level: member.level, equipment, template, daysPerWeek: days, sessionMinutes: 60, seed }),
    }
  }
  return [make('m1', 'ppl-upper', 4, 'Full Gym', 0), make('m2', 'full-body', 3, 'Dumbbells Only', 1)]
}

function loadPlans(): SavedPlan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as SavedPlan[]
  } catch { /* corrupted storage falls through to seed */ }
  return seedPlans()
}

const NAV: { id: View; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'members', label: 'Members', icon: '👥' },
  { id: 'builder', label: 'Plan Builder', icon: '⚡' },
  { id: 'library', label: 'Exercise Library', icon: '📚' },
  { id: 'saved', label: 'Saved Plans', icon: '🗂️' },
]

const VIEW_TITLES: Record<View, string> = {
  dashboard: 'Dashboard', members: 'Members', builder: 'Plan Builder',
  library: 'Exercise Library', saved: 'Saved Plans',
}

export default function App() {
  const [view, setView] = useState<View>('dashboard')
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null)
  const [builderMemberId, setBuilderMemberId] = useState('m1')
  const [builderPlan, setBuilderPlan] = useState<SavedPlan | null>(null)
  const [builderKey, setBuilderKey] = useState(0)
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>(loadPlans)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPlans)) } catch { /* storage full/blocked */ }
  }, [savedPlans])

  useEffect(() => { window.scrollTo({ top: 0 }) }, [view, selectedMemberId])

  const go = (v: View) => setView(v)
  const openMember = (id: string) => { setSelectedMemberId(id); setView('members') }
  const buildFor = (id: string) => {
    setBuilderMemberId(id)
    setBuilderPlan(null)
    setBuilderKey((k) => k + 1)
    setView('builder')
  }
  const openPlanInBuilder = (plan: SavedPlan) => {
    setBuilderPlan(plan)
    setBuilderMemberId(plan.memberId)
    setBuilderKey((k) => k + 1)
    setView('builder')
  }

  return (
    <ToastProvider>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">🏋️</span>
            <div>
              <div className="brand-name">ForgeFit Planner</div>
              <div className="brand-sub">Personalized Workout Generator</div>
            </div>
          </div>
          <span className="badge">DEMO · SIMULATED DATA</span>
          <nav className="side-nav" aria-label="Main navigation">
            {NAV.map((n) => (
              <button key={n.id} className={`nav-item ${view === n.id ? 'nav-active' : ''}`}
                onClick={() => go(n.id)} aria-current={view === n.id ? 'page' : undefined}>
                <span className="nav-icon" aria-hidden="true">{n.icon}</span>
                {n.label}
                {n.id === 'saved' && <span className="nav-count">{savedPlans.length}</span>}
                {n.id === 'members' && <span className="nav-count">{MEMBERS.length}</span>}
              </button>
            ))}
          </nav>
          <div className="sidebar-foot">
            <p>
              Members and logs are seeded sample data. Plans come from a transparent
              <strong> rule-based generator</strong> — no AI/ML model and no Supabase
              backend is connected.
            </p>
            <p className="muted small">Demo project by Azaan Ali Shahid</p>
          </div>
        </aside>

        <div className="main-col">
          <header className="topbar">
            <div className="topbar-title">{VIEW_TITLES[view]}</div>
            <div className="topbar-actions">
              <span className="badge badge-soft">DEMO · SIMULATED DATA</span>
              <button className="btn btn-primary btn-sm" onClick={() => go('builder')}>⚡ New plan</button>
            </div>
          </header>

          <main className="content">
            {view === 'dashboard' && (
              <Dashboard savedPlans={savedPlans} go={go} openMember={openMember} buildFor={buildFor} />
            )}
            {view === 'members' && (
              <Members selectedId={selectedMemberId} setSelectedId={setSelectedMemberId} buildFor={buildFor} />
            )}
            {view === 'builder' && (
              <PlanBuilder key={builderKey} initialMemberId={builderMemberId} initialPlan={builderPlan}
                onSave={(p) => setSavedPlans((prev) => [p, ...prev])}
                goSaved={() => go('saved')} />
            )}
            {view === 'library' && <ExerciseLibrary goBuilder={() => go('builder')} />}
            {view === 'saved' && (
              <SavedPlans plans={savedPlans}
                onDelete={(id) => setSavedPlans((prev) => prev.filter((p) => p.id !== id))}
                onDuplicate={(p) => setSavedPlans((prev) => [
                  { ...p, id: `plan-${Date.now()}`, title: `${p.title} (copy)`, seeded: false,
                    createdAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) },
                  ...prev,
                ])}
                onOpenInBuilder={openPlanInBuilder}
                goBuilder={() => go('builder')} />
            )}
          </main>

          <footer className="app-footer">
            ForgeFit Planner — Personalized Workout Generator · React + TypeScript + Vite ·
            seeded demo data, rule-based plan logic · by Azaan Ali Shahid
          </footer>
        </div>
      </div>
    </ToastProvider>
  )
}
