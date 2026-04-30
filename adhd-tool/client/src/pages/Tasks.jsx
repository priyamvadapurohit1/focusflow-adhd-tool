import { useEffect, useState } from 'react'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import { v4 as uuidv4 } from 'https://esm.sh/uuid@9'

const PRIORITIES = ['low', 'medium', 'high', 'urgent']
const PRIORITY_COLORS = { low: '#10B981', medium: '#F59E0B', high: '#F97316', urgent: '#EF4444' }
const STATUS_LABELS = { todo: '📋 To Do', inprogress: '⚡ In Progress', done: '✅ Done' }
const STATUS_COLORS = { todo: '#6366F1', inprogress: '#F59E0B', done: '#10B981' }

function TaskModal({ onClose, onSave, initial }) {
  const [title, setTitle]       = useState(initial?.title || '')
  const [desc, setDesc]         = useState(initial?.description || '')
  const [priority, setPriority] = useState(initial?.priority || 'medium')
  const [category, setCat]      = useState(initial?.category || '')
  const [dueDate, setDue]       = useState(initial?.dueDate?.slice(0,10) || '')
  const [estMins, setEst]       = useState(initial?.estimatedMins || 25)
  const [subtasks, setSubs]     = useState(initial?.subtasks || [])
  const [newSub, setNewSub]     = useState('')
  const [saving, setSaving]     = useState(false)

  function addSubtask() {
    if (!newSub.trim()) return
    setSubs(s => [...s, { id: Date.now().toString(), title: newSub.trim(), done: false }])
    setNewSub('')
  }

  async function handleSave() {
    if (!title.trim()) return
    setSaving(true)
    try {
      await onSave({ title: title.trim(), description: desc, priority, category, dueDate: dueDate || undefined, estimatedMins: +estMins, subtasks })
      onClose()
    } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{initial ? '✏️ Edit Task' : '➕ New Task'}</div>

        <div className="form-group">
          <label className="form-label">Task Title *</label>
          <input className="form-input" placeholder="What needs to get done?" value={title}
            onChange={e => setTitle(e.target.value)} autoFocus />
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" rows={2} placeholder="Add more details..." value={desc}
            onChange={e => setDesc(e.target.value)} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select className="form-select" value={priority} onChange={e => setPriority(e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <input className="form-input" placeholder="e.g. Work, School" value={category}
              onChange={e => setCat(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input className="form-input" type="date" value={dueDate} onChange={e => setDue(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Est. Minutes</label>
            <input className="form-input" type="number" min="5" max="480" value={estMins}
              onChange={e => setEst(e.target.value)} />
            <p className="form-hint">Break it into 25-min chunks!</p>
          </div>
        </div>

        {/* Subtasks */}
        <div className="form-group">
          <label className="form-label">Subtasks</label>
          {subtasks.map(s => (
            <div key={s.id} className="subtask-row">
              <span style={{ flex: 1, fontSize: 13 }}>{s.title}</span>
              <button className="btn btn-danger btn-xs" onClick={() => setSubs(ss => ss.filter(x => x.id !== s.id))}>✕</button>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            <input className="form-input" placeholder="Add a subtask..." value={newSub}
              onChange={e => setNewSub(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSubtask()} />
            <button className="btn btn-outline btn-sm" onClick={addSubtask}>Add</button>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || !title.trim()}>
            {saving ? 'Saving…' : initial ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  )
}

function TaskCard({ task, onEdit, onDelete, onStatusChange, onSubtaskToggle }) {
  const overdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
  const doneCount = task.subtasks?.filter(s => s.done).length || 0
  const totalSubs = task.subtasks?.length || 0

  return (
    <div className={`task-card ${task.status === 'done' ? 'done' : ''}`}>
      <div className="tc-top">
        <div className={`tc-check ${task.status === 'done' ? 'checked' : ''}`}
          onClick={() => onStatusChange(task._id, task.status === 'done' ? 'todo' : 'done')}>
          {task.status === 'done' && '✓'}
        </div>
        <div style={{ flex: 1 }}>
          <div className={`tc-title ${task.status === 'done' ? 'done' : ''}`}>{task.title}</div>
          <div className="tc-meta">
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: PRIORITY_COLORS[task.priority], display: 'inline-block' }} />
            <span style={{ fontSize: 11.5, color: 'var(--text2)', fontWeight: 600 }}>{task.priority}</span>
            {task.category && <span className="badge badge-purple">{task.category}</span>}
            {task.dueDate && <span style={{ fontSize: 11.5, color: overdue ? 'var(--red)' : 'var(--text2)', fontWeight: 600 }}>📅 {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>}
            {totalSubs > 0 && <span style={{ fontSize: 11.5, color: 'var(--text2)' }}>☑ {doneCount}/{totalSubs}</span>}
          </div>
          {totalSubs > 0 && (
            <div className="prog-track" style={{ height: 4, marginTop: 6 }}>
              <div className="prog-fill" style={{ width: `${(doneCount / totalSubs) * 100}%`, background: 'var(--green)' }} />
            </div>
          )}
        </div>
        <div className="tc-actions">
          <button className="btn btn-outline btn-xs" onClick={() => onEdit(task)}>Edit</button>
          <button className="btn btn-danger btn-xs" onClick={() => onDelete(task._id)}>Del</button>
        </div>
      </div>
    </div>
  )
}

export default function Tasks() {
  const toast = useToast()
  const [tasks, setTasks]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [showModal, setModal]   = useState(false)
  const [editing, setEditing]   = useState(null)
  const [view, setView]         = useState('kanban')
  const [filter, setFilter]     = useState({ priority: '', search: '' })

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter.priority) params.priority = filter.priority
      if (filter.search)   params.search   = filter.search
      setTasks(await api.getTasks(params))
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filter])

  async function handleSave(data) {
    if (editing) {
      const updated = await api.updateTask(editing._id, data)
      setTasks(ts => ts.map(t => t._id === updated._id ? updated : t))
      toast('Updated!', data.title)
    } else {
      const created = await api.createTask(data)
      setTasks(ts => [created, ...ts])
      toast('Task created!', data.title)
    }
    setEditing(null)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this task?')) return
    await api.deleteTask(id)
    setTasks(ts => ts.filter(t => t._id !== id))
    toast('Deleted', '', 'error')
  }

  async function handleStatusChange(id, status) {
    const updated = await api.updateTask(id, { status })
    setTasks(ts => ts.map(t => t._id === updated._id ? updated : t))
    if (status === 'done') toast('Task complete! 🎉', '', 'success')
  }

  const cols = {
    todo:       tasks.filter(t => t.status === 'todo'),
    inprogress: tasks.filter(t => t.status === 'inprogress'),
    done:       tasks.filter(t => t.status === 'done'),
  }

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: 28 }}>Tasks 📋</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>{tasks.length} total · {cols.done.length} done</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className={`btn btn-sm ${view === 'kanban' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setView('kanban')}>⬜ Board</button>
          <button className={`btn btn-sm ${view === 'list' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setView('list')}>☰ List</button>
          <button className="btn btn-primary" onClick={() => { setEditing(null); setModal(true) }}>➕ New Task</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <input className="form-input" style={{ width: 220 }} placeholder="🔍 Search tasks..." value={filter.search}
          onChange={e => setFilter(f => ({ ...f, search: e.target.value }))} />
        <select className="form-select" style={{ width: 140 }} value={filter.priority}
          onChange={e => setFilter(f => ({ ...f, priority: e.target.value }))}>
          <option value="">All priorities</option>
          {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        {(filter.search || filter.priority) && (
          <button className="btn btn-outline btn-sm" onClick={() => setFilter({ priority: '', search: '' })}>Clear</button>
        )}
      </div>

      {loading ? <div className="spinner" /> : tasks.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="es-emoji">📋</div>
            <h3>No tasks yet!</h3>
            <p>Start by adding your first task. Break big tasks into smaller ones!</p>
            <button className="btn btn-primary" onClick={() => { setEditing(null); setModal(true) }}>➕ Add your first task</button>
          </div>
        </div>
      ) : view === 'kanban' ? (
        <div className="kanban-board">
          {Object.entries(cols).map(([status, statusTasks]) => (
            <div key={status} className="kanban-col">
              <div className="kanban-col-header">
                <div className="kanban-col-title">
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_COLORS[status], display: 'inline-block' }} />
                  {STATUS_LABELS[status]}
                </div>
                <div className="kanban-col-count">{statusTasks.length}</div>
              </div>
              <div className="kanban-tasks">
                {statusTasks.map(t => (
                  <TaskCard key={t._id} task={t}
                    onEdit={(t) => { setEditing(t); setModal(true) }}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange} />
                ))}
                {statusTasks.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text3)', fontSize: 13 }}>
                    Nothing here yet
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          {tasks.map(t => (
            <TaskCard key={t._id} task={t}
              onEdit={(t) => { setEditing(t); setModal(true) }}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}

      {showModal && (
        <TaskModal initial={editing} onClose={() => { setModal(false); setEditing(null) }} onSave={handleSave} />
      )}
    </div>
  )
}
