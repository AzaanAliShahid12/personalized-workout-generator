import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { avatarColor, initials } from '../lib/engine'

/* ---------------- Toasts ---------------- */

interface Toast { id: number; title: string; body?: string; kind: 'success' | 'info' | 'danger' }
const ToastContext = createContext<(title: string, body?: string, kind?: Toast['kind']) => void>(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)
  const push = useCallback((title: string, body?: string, kind: Toast['kind'] = 'success') => {
    const id = nextId.current++
    setToasts((t) => [...t.slice(-3), { id, title, body, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`} role="status">
            <span className="toast-icon" aria-hidden="true">{t.kind === 'success' ? '✓' : t.kind === 'danger' ? '!' : 'i'}</span>
            <div>
              <div className="toast-title">{t.title}</div>
              {t.body && <div className="toast-body">{t.body}</div>}
            </div>
            <button className="toast-close" aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

/* ---------------- Modal ---------------- */

export function Modal({ title, subtitle, onClose, children, wide }: {
  title: string; subtitle?: string; onClose: () => void; children: ReactNode; wide?: boolean
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="muted">{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

export function ConfirmDialog({ title, body, confirmLabel, onCancel, onConfirm }: {
  title: string; body: string; confirmLabel: string; onCancel: () => void; onConfirm: () => void
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>{body}</p>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Modal>
  )
}

/* ---------------- Small pieces ---------------- */

export function Avatar({ id, name, size = 40 }: { id: string; name: string; size?: number }) {
  const color = avatarColor(id)
  return (
    <span className="avatar" style={{ width: size, height: size, background: `${color}26`, color, fontSize: size * 0.36 }} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

const GOAL_CLASS: Record<string, string> = {
  'Build Muscle': 'pill-amber', 'Lose Fat': 'pill-green', 'Get Stronger': 'pill-red', 'Improve Fitness': 'pill-blue',
  Beginner: 'pill-blue', Intermediate: 'pill-amber', Advanced: 'pill-red',
}
export function Pill({ children, tone }: { children: ReactNode; tone?: string }) {
  return <span className={`pill ${tone ?? GOAL_CLASS[String(children)] ?? 'pill-grey'}`}>{children}</span>
}

export function StatCard({ label, value, delta, deltaUp, icon, accent }: {
  label: string; value: string; delta?: string; deltaUp?: boolean; icon: string; accent: string
}) {
  return (
    <div className="card stat-card">
      <div className="stat-top">
        <span className="stat-icon" style={{ background: `${accent}22`, color: accent }} aria-hidden="true">{icon}</span>
        {delta && <span className={`delta ${deltaUp === false ? 'delta-down' : deltaUp ? 'delta-up' : ''}`}>{deltaUp === undefined ? '' : deltaUp ? '▲ ' : '▼ '}{delta}</span>}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

export function EmptyState({ icon, title, body, action }: {
  icon: string; title: string; body: string; action?: ReactNode
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  )
}

export function CardHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="card-head">
      <div>
        <h2>{title}</h2>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

export function ProgressBar({ pct, color = 'var(--accent)' }: { pct: number; color?: string }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }} />
    </div>
  )
}
