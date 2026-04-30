import { useState } from 'react'
import { ToastProvider } from './context/ToastContext'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import { Habits, Notes, Focus } from './pages/HabitsNotesFocus'

const NAV = [
  { id: 'dashboard', label: 'Home',        icon: '🏠' },
  { id: 'tasks',     label: 'Tasks',       icon: '📋' },
  { id: 'habits',    label: 'Habits',      icon: '⭐' },
  { id: 'notes',     label: 'Notes',       icon: '💡' },
  { id: 'focus',     label: 'Focus Timer', icon: '🎯' },
]

const MOODS = ['😴','😐','😊','😄','🚀']

function Sidebar({ page, setPage }) {
  const [mood, setMood] = useState(null)
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        Focus<span>Flow</span>
        <span className="tagline">Your ADHD-friendly organizer</span>
      </div>
      <div className="sidebar-section">Menu</div>
      {NAV.map(n => (
        <button key={n.id} className={`nav-item ${page === n.id ? 'active' : ''}`} onClick={() => setPage(n.id)}>
          <span className="nav-icon">{n.icon}</span>
          {n.label}
        </button>
      ))}
      <div className="sidebar-spacer" />
      <div className="mood-widget">
        <div className="mw-label">How are you feeling?</div>
        <div className="mood-btns">
          {MOODS.map((m, i) => (
            <button key={i} className={`mood-btn ${mood === i ? 'selected' : ''}`}
              onClick={() => setMood(i)} title={['Tired','Okay','Good','Great','Energized'][i]}>
              {m}
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}

function AppInner() {
  const [page, setPage] = useState('dashboard')
  return (
    <div className="app-layout">
      <Sidebar page={page} setPage={setPage} />
      <main className="main">
        {page === 'dashboard' && <Dashboard onNav={setPage} />}
        {page === 'tasks'     && <Tasks />}
        {page === 'habits'    && <Habits />}
        {page === 'notes'     && <Notes />}
        {page === 'focus'     && <Focus />}
      </main>
    </div>
  )
}

export default function App() {
  return <ToastProvider><AppInner /></ToastProvider>
}
