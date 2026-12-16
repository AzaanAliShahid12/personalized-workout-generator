import { useMemo } from 'react'
import { ACTIVITY_FEED, MEMBERS } from '../data/members'
import { EXERCISES } from '../data/exercises'
import type { SavedPlan, View } from '../types'
import { BarChart, DonutChart, LineChart, Sparkline } from '../components/charts'
import { Avatar, CardHead, Pill, ProgressBar, StatCard } from '../components/ui'

const GOAL_COLORS: Record<string, string> = {
  'Build Muscle': '#f59e0b', 'Lose Fat': '#34d399', 'Get Stronger': '#fb7185', 'Improve Fitness': '#38bdf8',
}
const KIND_ICON: Record<string, string> = { pr: '🏆', plan: '🗂️', session: '✅', milestone: '🔥', nutrition: '🥗' }

export default function Dashboard({ savedPlans, go, openMember, buildFor }: {
  savedPlans: SavedPlan[]
  go: (v: View) => void
  openMember: (id: string) => void
  buildFor: (id: string) => void
}) {
  const stats = useMemo(() => {
    const sessionsThisWeek = MEMBERS.reduce((a, m) => a + m.weeklySessions[m.weeklySessions.length - 1], 0)
    const avgAdherence = Math.round(MEMBERS.reduce((a, m) => a + m.adherencePct, 0) / MEMBERS.length)
    const gains = MEMBERS.flatMap((m) => m.lifts.map((l) => l.trend[l.trend.length - 1] - l.trend[0]))
    const avgGain = Math.round((gains.reduce((a, b) => a + b, 0) / gains.length) * 10) / 10
    const weeklyTotals = Array.from({ length: 8 }, (_, i) => MEMBERS.reduce((a, m) => a + m.weeklySessions[i], 0))
    // Median top-set index (first log = 100) across every tracked lift —
    // median, so beginners doubling light dumbbells do not skew the line.
    const strengthIndex = Array.from({ length: 8 }, (_, i) => {
      const vals = MEMBERS.flatMap((m) => m.lifts.filter((l) => l.trend[0] > 0).map((l) => (l.trend[i] / l.trend[0]) * 100))
        .sort((a, b) => a - b)
      return Math.round(vals[Math.floor(vals.length / 2)])
    })
    const goalSlices = Object.keys(GOAL_COLORS).map((g) => ({
      label: g, value: MEMBERS.filter((m) => m.goal === g).length, color: GOAL_COLORS[g],
    }))
    const topProgress = [...MEMBERS]
      .map((m) => ({ member: m, gain: m.lifts.reduce((a, l) => a + (l.trend[7] - l.trend[0]), 0) }))
      .sort((a, b) => b.gain - a.gain)
      .slice(0, 5)
    return { sessionsThisWeek, avgAdherence, avgGain, weeklyTotals, strengthIndex, goalSlices, topProgress }
  }, [])

  return (
    <div className="view">
      <div className="hero card">
        <div>
          <h1>Training plans that adapt to every member</h1>
          <p>
            Pick a member, set their goal and schedule, and the generator builds a weekly plan from their
            logged performance — loads, progression rules and nutrition targets included.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => go('builder')}>⚡ Generate a plan</button>
            <button className="btn btn-ghost" onClick={() => go('library')}>Browse {EXERCISES.length} exercises</button>
          </div>
        </div>
        <div className="hero-panel" aria-hidden="true">
          <div className="hero-panel-row"><span>This week</span><strong>{stats.sessionsThisWeek} sessions</strong></div>
          <div className="hero-panel-row"><span>Avg. adherence</span><strong>{stats.avgAdherence}%</strong></div>
          <div className="hero-panel-row"><span>Saved plans</span><strong>{savedPlans.length}</strong></div>
          <ProgressBar pct={stats.avgAdherence} color="#34d399" />
          <div className="muted small">Members are completing {stats.avgAdherence}% of scheduled sessions.</div>
        </div>
      </div>

      <div className="grid grid4">
        <StatCard label="Active members" value={String(MEMBERS.length)} delta="2 joined this month" icon="👥" accent="#38bdf8" />
        <StatCard label="Sessions this week" value={String(stats.sessionsThisWeek)} delta={stats.weeklyTotals[7] === stats.weeklyTotals[6] ? 'level with last week' : `${stats.weeklyTotals[7] - stats.weeklyTotals[6] > 0 ? '+' : ''}${stats.weeklyTotals[7] - stats.weeklyTotals[6]} vs last week`}
          deltaUp={stats.weeklyTotals[7] >= stats.weeklyTotals[6]} icon="🏋️" accent="#f59e0b" />
        <StatCard label="Avg. adherence" value={`${stats.avgAdherence}%`} delta="of scheduled sessions" icon="🎯" accent="#34d399" />
        <StatCard label="Avg. lift gain (8 logs)" value={`+${stats.avgGain} kg`} delta="across tracked lifts" icon="📈" accent="#f472b6" />
      </div>

      <div className="grid grid-2-1">
        <div className="card">
          <CardHead title="Gym sessions per week" sub="Completed sessions across all members, last 8 weeks" />
          <BarChart data={stats.weeklyTotals} labels={stats.weeklyTotals.map((_, i) => `W${i + 1}`)} unit=" sessions" />
        </div>
        <div className="card">
          <CardHead title="Members by goal" sub="What members are training for" />
          <DonutChart slices={stats.goalSlices} centerValue={String(MEMBERS.length)} centerLabel="members" />
        </div>
      </div>

      <div className="grid grid-2-1">
        <div className="card">
          <CardHead title="Strength progression index" sub="Median top-set weight across all tracked lifts (first log = 100)" />
          <LineChart data={stats.strengthIndex} labels={stats.strengthIndex.map((_, i) => `Log ${i + 1}`)} unit="" color="#34d399" />
        </div>
        <div className="card">
          <CardHead title="Recent activity" sub="Latest member milestones and sessions" />
          <ul className="feed">
            {ACTIVITY_FEED.slice(0, 6).map((a) => (
              <li key={a.id}>
                <span className="feed-icon" aria-hidden="true">{KIND_ICON[a.kind]}</span>
                <div>
                  <div><strong>{a.memberName}</strong> {a.action}</div>
                  <div className="muted small">{a.detail}</div>
                </div>
                <span className="feed-time">{a.timeAgo}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card">
        <CardHead title="Top progress this block" sub="Total top-set gains across each member's tracked lifts"
          action={<button className="btn btn-ghost btn-sm" onClick={() => go('members')}>View all members →</button>} />
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Member</th><th>Goal</th><th>Level</th><th>Adherence</th><th>Best lift trend</th><th>Total gain</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {stats.topProgress.map(({ member: m, gain }) => {
                const best = [...m.lifts].sort((a, b) => (b.trend[7] - b.trend[0]) - (a.trend[7] - a.trend[0]))[0]
                return (
                  <tr key={m.id} className="clickable" onClick={() => openMember(m.id)}>
                    <td><span className="member-cell"><Avatar id={m.id} name={m.name} size={34} /><strong>{m.name}</strong></span></td>
                    <td><Pill>{m.goal}</Pill></td>
                    <td><Pill>{m.level}</Pill></td>
                    <td>
                      <span className="adherence-cell"><ProgressBar pct={m.adherencePct} color="#34d399" />{m.adherencePct}%</span>
                    </td>
                    <td><span className="trend-cell"><Sparkline data={best.trend} /> <span className="muted small">{best.exercise}</span></span></td>
                    <td><strong className="text-green">+{gain} kg</strong></td>
                    <td><button className="btn btn-ghost btn-xs" onClick={(e) => { e.stopPropagation(); buildFor(m.id) }}>Build plan</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
