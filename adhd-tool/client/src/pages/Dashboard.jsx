import { useEffect, useState } from 'react'
import { api } from '../api'

const PRIORITY_COLORS = { low: 'badge-green', medium: 'badge-amber', high: 'badge-red', urgent: 'badge-red' }
const PRIORITY_LABELS = { low: '🟢 Low', medium: '🟡 Medium', high: '🔴 High', urgent: '🚨 Urgent' }

export default function Dashboard({ onNav }) {
  const [stats, setStats] = useState(null)

  useEffect(() => { api.getStats().then(setStats) }, [])

  if (!stats) return <div className="spinner" />

  const completionPct = stats.totalTasks > 0 ? Math.round((stats.doneTasks / stats.totalTasks) * 100) : 0

  return (
    <div>
      <div className="page-header">
        <h1>Good to see you 👋</h1>
        <p>Here's what's on your plate today</p>
      </div>

      <div className="stats-grid">
        {[
          { i: '✅', l: 'Tasks Done',     v: stats.doneTasks,   s: `of ${stats.totalTasks} total`,      c: 'var(--green)' },
          { i: '⚡', l: 'Habits Tracked', v: stats.totalHabits, s: 'active habits',                     c: 'var(--purple)' },
          { i: '🎯', l: 'Focus Sessions', v: stats.totalFocus,  s: 'completed',                         c: 'var(--amber)' },
          { i: '📊', l: 'Completion',     v: `${completionPct}%`, s: 'of all tasks done',               c: completionPct > 50 ? 'var(--green)' : 'var(--amber)' },
        ].map(({ i, l, v, s, c }) => (
          <div key={l} className="stat-card">
            <div className="si">{i}</div>
            <div className="sl">{l}</div>
            <div className="sv" style={{ color: c }}>{v}</div>
            <div className="ss">{s}</div>
          </div>
        ))}
      </div>

      {/* Overall progress */}
      {stats.totalTasks > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>Overall Progress</span>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>{stats.doneTasks} / {stats.totalTasks} tasks</span>
          </div>
          <div className="prog-track">
            <div className="prog-fill" style={{ width: `${completionPct}%`, background: 'linear-gradient(90deg, var(--purple), var(--purple2))' }} />
          </div>
        </div>
      )}

      <div className="grid-2">
        {/* Due today */}
        <div className="card">
          <div className="section-header">
            <h2>Due Today 📅</h2>
            <button className="btn btn-outline btn-sm" onClick={() => onNav('tasks')}>View all</button>
          </div>
          {stats.todayTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <div className="es-emoji">🎉</div>
              <p style={{ margin: 0 }}>Nothing due today!</p>
            </div>
          ) : stats.todayTasks.map(t => (
            <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
              <span className="priority-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: t.priority === 'urgent' ? 'var(--red)' : t.priority === 'high' ? '#F97316' : t.priority === 'medium' ? 'var(--amber)' : 'var(--green)' }} />
              <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{t.title}</span>
              <span className={`badge ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
            </div>
          ))}
        </div>

        {/* Urgent tasks */}
        <div className="card">
          <div className="section-header">
            <h2>🚨 Urgent</h2>
            <button className="btn btn-outline btn-sm" onClick={() => onNav('tasks')}>Add task</button>
          </div>
          {stats.urgentTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <div className="es-emoji">😌</div>
              <p style={{ margin: 0 }}>No urgent tasks</p>
            </div>
          ) : stats.urgentTasks.map(t => (
            <div key={t._id} style={{ padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>{t.title}</div>
              {t.dueDate && <div style={{ fontSize: 12, color: 'var(--red)', marginTop: 2 }}>Due: {new Date(t.dueDate).toLocaleDateString()}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card" style={{ marginTop: '1.25rem' }}>
        <h2 style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: 16, marginBottom: '1rem' }}>Quick Actions ⚡</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { label: '➕ New Task',    nav: 'tasks' },
            { label: '💡 New Note',   nav: 'notes' },
            { label: '⭐ Add Habit',  nav: 'habits' },
            { label: '🎯 Focus Mode', nav: 'focus' },
          ].map(({ label, nav }) => (
            <button key={nav} className="btn btn-outline" onClick={() => onNav(nav)}>{label}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
