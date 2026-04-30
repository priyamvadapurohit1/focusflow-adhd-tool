import { useEffect, useState } from 'react'
import { api } from '../api'
import { useToast } from '../context/ToastContext'

// ── HABITS ────────────────────────────────────────────────────────────────────
const HABIT_ICONS = ['⭐','💪','📚','🧘','🏃','💧','🥗','😴','🎯','✍️','🎵','🌿']
const HABIT_COLORS = ['#6366F1','#10B981','#F59E0B','#EF4444','#EC4899','#14B8A6','#F97316','#8B5CF6']

function HabitModal({ onClose, onSave }) {
  const [name, setName]   = useState('')
  const [desc, setDesc]   = useState('')
  const [icon, setIcon]   = useState('⭐')
  const [color, setColor] = useState('#6366F1')
  const [saving, setSaving] = useState(false)

  async function handle() {
    if (!name.trim()) return
    setSaving(true)
    try { await onSave({ name, description: desc, icon, color }); onClose() }
    finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">⭐ New Habit</div>
        <div className="form-group">
          <label className="form-label">Habit Name *</label>
          <input className="form-input" placeholder="e.g. Drink 8 glasses of water" value={name}
            onChange={e => setName(e.target.value)} autoFocus />
        </div>
        <div className="form-group">
          <label className="form-label">Why does this matter?</label>
          <input className="form-input" placeholder="Your motivation..." value={desc} onChange={e => setDesc(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Icon</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {HABIT_ICONS.map(i => (
              <button key={i} onClick={() => setIcon(i)}
                style={{ width: 38, height: 38, borderRadius: 10, border: icon === i ? '2.5px solid var(--purple)' : '1.5px solid var(--border2)', background: icon === i ? 'var(--purple-soft)' : 'transparent', fontSize: 20, cursor: 'pointer' }}>
                {i}
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Color</label>
          <div className="color-swatches">
            {HABIT_COLORS.map(c => (
              <div key={c} className={`color-swatch ${color === c ? 'selected' : ''}`}
                style={{ background: c }} onClick={() => setColor(c)} />
            ))}
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handle} disabled={saving || !name.trim()}>
            {saving ? 'Saving…' : 'Create Habit'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function Habits() {
  const toast = useToast()
  const [habits, setHabits] = useState([])
  const [showModal, setModal] = useState(false)

  useEffect(() => { api.getHabits().then(setHabits) }, [])

  async function handleCreate(data) {
    const h = await api.createHabit(data)
    setHabits(hs => [h, ...hs])
    toast('Habit created! ⭐', data.name)
  }

  async function handleComplete(id) {
    const updated = await api.completeHabit(id)
    setHabits(hs => hs.map(h => h._id === updated._id ? updated : h))
    const isNowDone = updated.completions.some(c => {
      const d = new Date(c); d.setHours(0,0,0,0)
      const today = new Date(); today.setHours(0,0,0,0)
      return d.getTime() === today.getTime()
    })
    toast(isNowDone ? 'Done! 🎉' : 'Unchecked', updated.name, isNowDone ? 'success' : 'info')
  }

  async function handleDelete(id) {
    if (!confirm('Delete this habit?')) return
    await api.deleteHabit(id)
    setHabits(hs => hs.filter(h => h._id !== id))
    toast('Habit removed', '', 'error')
  }

  function isDoneToday(habit) {
    const today = new Date(); today.setHours(0,0,0,0)
    return habit.completions.some(c => {
      const d = new Date(c); d.setHours(0,0,0,0)
      return d.getTime() === today.getTime()
    })
  }

  const doneToday = habits.filter(isDoneToday).length

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: 28 }}>Habits ⭐</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>{doneToday}/{habits.length} done today</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>➕ New Habit</button>
      </div>

      {habits.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="es-emoji">⭐</div>
            <h3>No habits yet!</h3>
            <p>Start small — even one habit a day builds momentum over time.</p>
            <button className="btn btn-primary" onClick={() => setModal(true)}>➕ Add your first habit</button>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {habits.map(h => {
            const done = isDoneToday(h)
            return (
              <div key={h._id} className={`habit-card ${done ? 'completed-today' : ''}`}>
                <div className="hc-top">
                  <div className="hc-icon" style={{ background: h.color + '22' }}>{h.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div className="hc-name">{h.name}</div>
                    {h.streak > 0 && <div className="hc-streak">🔥 {h.streak} day streak</div>}
                  </div>
                  <button className="btn btn-danger btn-xs" onClick={() => handleDelete(h._id)}>✕</button>
                </div>
                {h.description && <p style={{ fontSize: 12, color: 'var(--text2)' }}>{h.description}</p>}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className={`btn hc-check-btn ${done ? 'btn-outline' : 'btn-green'}`} style={{ flex: 1 }}
                    onClick={() => handleComplete(h._id)}>
                    {done ? '✓ Done today!' : 'Mark done'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && <HabitModal onClose={() => setModal(false)} onSave={handleCreate} />}
    </div>
  )
}

// ── NOTES ─────────────────────────────────────────────────────────────────────
const NOTE_COLORS = ['#FEF3C7','#DBEAFE','#D1FAE5','#FCE7F3','#EDE9FE','#FEE2E2','#CCFBF1','#F3F4F6']

function NoteModal({ onClose, onSave, initial }) {
  const [title, setTitle]     = useState(initial?.title || '')
  const [content, setContent] = useState(initial?.content || '')
  const [color, setColor]     = useState(initial?.color || '#FEF3C7')
  const [saving, setSaving]   = useState(false)

  async function handle() {
    if (!title.trim()) return
    setSaving(true)
    try { await onSave({ title, content, color }); onClose() }
    finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{initial ? '✏️ Edit Note' : '💡 New Note'}</div>
        <div className="form-group">
          <label className="form-label">Title *</label>
          <input className="form-input" placeholder="Note title..." value={title}
            onChange={e => setTitle(e.target.value)} autoFocus />
        </div>
        <div className="form-group">
          <label className="form-label">Content</label>
          <textarea className="form-textarea" rows={5} placeholder="Write anything — ideas, reminders, thoughts..." value={content}
            onChange={e => setContent(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Card Color</label>
          <div className="color-swatches">
            {NOTE_COLORS.map(c => (
              <div key={c} className={`color-swatch ${color === c ? 'selected' : ''}`}
                style={{ background: c, border: color === c ? '3px solid var(--text)' : '1.5px solid var(--border2)' }}
                onClick={() => setColor(c)} />
            ))}
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handle} disabled={saving || !title.trim()}>
            {saving ? 'Saving…' : initial ? 'Update Note' : 'Save Note'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function Notes() {
  const toast = useToast()
  const [notes, setNotes]   = useState([])
  const [showModal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)

  useEffect(() => { api.getNotes().then(setNotes) }, [])

  async function handleSave(data) {
    if (editing) {
      const updated = await api.updateNote(editing._id, data)
      setNotes(ns => ns.map(n => n._id === updated._id ? updated : n))
      toast('Note updated!', data.title)
    } else {
      const created = await api.createNote(data)
      setNotes(ns => [created, ...ns])
      toast('Note saved! 💡', data.title)
    }
    setEditing(null)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this note?')) return
    await api.deleteNote(id)
    setNotes(ns => ns.filter(n => n._id !== id))
    toast('Note deleted', '', 'error')
  }

  async function togglePin(note) {
    const updated = await api.updateNote(note._id, { pinned: !note.pinned })
    setNotes(ns => ns.map(n => n._id === updated._id ? updated : n).sort((a, b) => b.pinned - a.pinned))
  }

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: 28 }}>Notes 💡</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>{notes.length} notes</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModal(true) }}>➕ New Note</button>
      </div>

      {notes.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="es-emoji">💡</div>
            <h3>No notes yet!</h3>
            <p>Capture your thoughts, ideas, and reminders here before they slip away.</p>
            <button className="btn btn-primary" onClick={() => { setEditing(null); setModal(true) }}>➕ Add your first note</button>
          </div>
        </div>
      ) : (
        <div className="grid-auto">
          {notes.map(n => (
            <div key={n._id} className="note-card" style={{ background: n.color }}
              onClick={() => { setEditing(n); setModal(true) }}>
              {n.pinned && <span className="nc-pin">📌</span>}
              <div className="nc-title">{n.title}</div>
              {n.content && <div className="nc-content">{n.content}</div>}
              <div className="nc-actions" onClick={e => e.stopPropagation()}>
                <button className="btn btn-outline btn-xs" onClick={() => togglePin(n)}>{n.pinned ? 'Unpin' : '📌 Pin'}</button>
                <button className="btn btn-danger btn-xs" onClick={() => handleDelete(n._id)}>Delete</button>
              </div>
              <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.4)', marginTop: 8 }}>
                {new Date(n.updatedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && <NoteModal initial={editing} onClose={() => { setModal(false); setEditing(null) }} onSave={handleSave} />}
    </div>
  )
}

// ── FOCUS TIMER ───────────────────────────────────────────────────────────────
export function Focus() {
  const toast = useToast()
  const [minutes, setMinutes] = useState(25)
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [running, setRunning]   = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [taskLabel, setTaskLabel] = useState('')
  const [sessions, setSessions]   = useState([])
  const [phase, setPhase]         = useState('focus') // focus | break

  useEffect(() => { api.getFocus().then(setSessions) }, [])

  useEffect(() => {
    if (!running) return
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval)
          setRunning(false)
          handleComplete()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [running])

  async function handleStart() {
    const session = await api.createFocus({ duration: minutes, taskTitle: taskLabel || 'Focus session', startedAt: new Date() })
    setSessionId(session._id)
    setTimeLeft(minutes * 60)
    setRunning(true)
    toast('Focus started! 🎯', `${minutes} min session`)
  }

  async function handleComplete() {
    if (sessionId) {
      await api.updateFocus(sessionId, { completed: true, endedAt: new Date() })
      const updated = await api.getFocus()
      setSessions(updated)
    }
    toast('Session complete! 🎉', 'Great work!', 'success')
    setPhase('break')
    setTimeLeft(5 * 60)
  }

  function handleReset() {
    setRunning(false)
    setTimeLeft(minutes * 60)
    setPhase('focus')
    setSessionId(null)
  }

  const total = phase === 'focus' ? minutes * 60 : 5 * 60
  const pct   = ((total - timeLeft) / total) * 100
  const mins  = Math.floor(timeLeft / 60).toString().padStart(2, '0')
  const secs  = (timeLeft % 60).toString().padStart(2, '0')
  const r = 90, circ = 2 * Math.PI * r
  const dash = circ - (pct / 100) * circ

  return (
    <div>
      <div className="page-header">
        <h1>Focus Mode 🎯</h1>
        <p>Block distractions and get into flow state</p>
      </div>

      <div className="grid-2">
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <div style={{ marginBottom: '1rem', fontSize: 14, fontWeight: 700, color: phase === 'focus' ? 'var(--purple)' : 'var(--green)' }}>
            {phase === 'focus' ? '🎯 Focus Time' : '☕ Break Time'}
          </div>

          <div className="timer-ring">
            <svg width="220" height="220" viewBox="0 0 220 220">
              <circle cx="110" cy="110" r={r} fill="none" stroke="var(--bg2)" strokeWidth="10" />
              <circle cx="110" cy="110" r={r} fill="none"
                stroke={phase === 'focus' ? 'var(--purple)' : 'var(--green)'}
                strokeWidth="10" strokeLinecap="round"
                strokeDasharray={circ} strokeDashoffset={dash}
                style={{ transition: 'stroke-dashoffset 1s linear' }} />
            </svg>
            <div className="timer-inner">
              <div>
                <div style={{ fontFamily: 'Nunito', fontSize: 52, fontWeight: 900, letterSpacing: -2 }}>{mins}:{secs}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600 }}>{Math.round(pct)}% complete</div>
              </div>
            </div>
          </div>

          {!running && phase === 'focus' && (
            <>
              <div className="form-group" style={{ marginTop: '1.5rem', textAlign: 'left' }}>
                <label className="form-label">What are you working on?</label>
                <input className="form-input" placeholder="Task name (optional)" value={taskLabel}
                  onChange={e => setTaskLabel(e.target.value)} />
              </div>
              <div className="form-group" style={{ textAlign: 'left' }}>
                <label className="form-label">Session Length</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[15, 25, 45, 60].map(m => (
                    <button key={m} className={`btn btn-sm ${minutes === m ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => { setMinutes(m); setTimeLeft(m * 60) }}>
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: '1rem' }}>
            {!running && phase === 'focus' && (
              <button className="btn btn-primary" style={{ minWidth: 140 }} onClick={handleStart}>▶ Start Focus</button>
            )}
            {running && (
              <button className="btn btn-outline" onClick={() => setRunning(false)}>⏸ Pause</button>
            )}
            {!running && timeLeft < minutes * 60 && phase === 'focus' && (
              <button className="btn btn-green" onClick={() => setRunning(true)}>▶ Resume</button>
            )}
            {phase === 'break' && (
              <button className="btn btn-primary" onClick={handleReset}>🔄 New Session</button>
            )}
            {(running || timeLeft < minutes * 60) && phase === 'focus' && (
              <button className="btn btn-danger btn-sm" onClick={handleReset}>Reset</button>
            )}
          </div>

          {phase === 'break' && (
            <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'var(--green-soft)', borderRadius: 'var(--radius-sm)', color: 'var(--green)', fontWeight: 700 }}>
              🎉 Great work! Take a 5-min break!
            </div>
          )}
        </div>

        {/* Session history */}
        <div className="card">
          <div className="section-header"><h2>Recent Sessions</h2></div>
          {sessions.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <div className="es-emoji">🎯</div>
              <p style={{ margin: 0 }}>No sessions yet — start your first!</p>
            </div>
          ) : sessions.slice(0, 8).map(s => (
            <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 18 }}>{s.completed ? '✅' : '⏸'}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{s.taskTitle || 'Focus session'}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{s.duration} min · {new Date(s.createdAt).toLocaleDateString()}</div>
              </div>
              {s.completed && <span className="badge badge-green">Done</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
