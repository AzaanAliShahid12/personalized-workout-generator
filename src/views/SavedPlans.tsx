import { useMemo, useState } from 'react'
import { MEMBERS } from '../data/members'
import type { SavedPlan } from '../types'
import { nutritionTargets } from '../lib/engine'
import { Avatar, ConfirmDialog, EmptyState, Modal, useToast } from '../components/ui'
import { DayCard, PlanSummaryPills, PrintSheet, WeeklyCalendar } from '../components/plan'

export default function SavedPlans({ plans, onDelete, onDuplicate, onOpenInBuilder, goBuilder }: {
  plans: SavedPlan[]
  onDelete: (id: string) => void
  onDuplicate: (plan: SavedPlan) => void
  onOpenInBuilder: (plan: SavedPlan) => void
  goBuilder: () => void
}) {
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'newest' | 'member' | 'days'>('newest')
  const [viewing, setViewing] = useState<SavedPlan | null>(null)
  const [deleting, setDeleting] = useState<SavedPlan | null>(null)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = plans.filter((p) =>
      q === '' || p.title.toLowerCase().includes(q) || p.memberName.toLowerCase().includes(q) ||
      p.goal.toLowerCase().includes(q) || p.templateName.toLowerCase().includes(q))
    if (sort === 'member') return [...filtered].sort((a, b) => a.memberName.localeCompare(b.memberName))
    if (sort === 'days') return [...filtered].sort((a, b) => b.daysPerWeek - a.daysPerWeek)
    return filtered
  }, [plans, query, sort])

  const viewingMember = viewing ? MEMBERS.find((m) => m.id === viewing.memberId) : undefined

  return (
    <div className="view">
      <div className="view-head">
        <div>
          <h1>Saved Plans</h1>
          <p className="muted">{plans.length} plan{plans.length === 1 ? '' : 's'} stored in this browser (localStorage).</p>
        </div>
        <button className="btn btn-primary" onClick={goBuilder}>⚡ Generate a new plan</button>
      </div>

      {plans.length > 0 && (
        <div className="card toolbar-card">
          <div className="toolbar">
            <label className="search-box">
              <span aria-hidden="true">🔍</span>
              <input type="search" placeholder="Search by member, goal or template…" value={query}
                onChange={(e) => setQuery(e.target.value)} aria-label="Search saved plans" />
            </label>
            <label className="filter-field">Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
                <option value="newest">Newest first</option>
                <option value="member">Member name</option>
                <option value="days">Days per week</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {plans.length === 0 ? (
        <div className="card">
          <EmptyState icon="🗂️" title="No saved plans yet"
            body="Generate a weekly plan in the Plan Builder and save it — it will live here, ready to view, duplicate or print."
            action={<button className="btn btn-primary" onClick={goBuilder}>⚡ Open Plan Builder</button>} />
        </div>
      ) : rows.length === 0 ? (
        <div className="card">
          <EmptyState icon="🔍" title="No plans match that search"
            body="Try searching by member name, goal (e.g. “muscle”) or template (e.g. “push”)."
            action={<button className="btn btn-ghost" onClick={() => setQuery('')}>Clear search</button>} />
        </div>
      ) : (
        <div className="grid grid2">
          {rows.map((p) => (
            <div key={p.id} className="card saved-card">
              <div className="saved-head">
                <Avatar id={p.memberId} name={p.memberName} size={44} />
                <div>
                  <h3>{p.title}</h3>
                  <div className="muted small">
                    Created {p.createdAt}{p.seeded ? ' · sample plan' : ''} · {p.days.reduce((a, d) => a + d.exercises.length, 0)} exercises/week
                  </div>
                </div>
              </div>
              <PlanSummaryPills plan={p} />
              <div className="saved-days">
                {p.days.map((d) => (
                  <span key={d.day + d.focus} className="saved-day-chip">
                    <strong>{d.weekday.slice(0, 3)}</strong> {d.focus}
                  </span>
                ))}
              </div>
              <div className="saved-actions">
                <button className="btn btn-primary btn-sm" onClick={() => setViewing(p)}>View plan</button>
                <button className="btn btn-ghost btn-sm" onClick={() => onOpenInBuilder(p)}>Open in builder</button>
                <button className="btn btn-ghost btn-sm" onClick={() => { onDuplicate(p); toast('Plan duplicated', 'A copy was added to the top of your saved plans.') }}>Duplicate</button>
                <button className="btn btn-danger-ghost btn-sm" onClick={() => setDeleting(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewing && (
        <>
          <Modal title={viewing.title} subtitle={`Created ${viewing.createdAt} · ${viewing.daysPerWeek} days/week · ${viewing.equipment}`}
            wide onClose={() => setViewing(null)}>
            <PlanSummaryPills plan={viewing} />
            <div style={{ margin: '16px 0' }}><WeeklyCalendar days={viewing.days} /></div>
            <div className="grid grid2">
              {viewing.days.map((d) => <DayCard key={d.day + d.focus} day={d} />)}
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setViewing(null)}>Close</button>
              <button className="btn btn-ghost" onClick={() => { const p = viewing; setViewing(null); onOpenInBuilder(p) }}>Open in builder</button>
              <button className="btn btn-primary" onClick={() => window.print()}>🖨️ Print / save as PDF</button>
            </div>
          </Modal>
          <PrintSheet plan={viewing} member={viewingMember}
            targets={viewingMember ? nutritionTargets(viewingMember, viewing.goal) : undefined} />
        </>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this plan?"
          body={`“${deleting.title}” will be permanently removed from this browser. This cannot be undone.`}
          confirmLabel="Delete plan"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onDelete(deleting.id)
            setDeleting(null)
            toast('Plan deleted', 'The saved plan was removed from this browser.', 'danger')
          }} />
      )}
    </div>
  )
}
