const BASE = '/api'

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

export const api = {
  // Tasks
  getTasks:    (p = {}) => req('/tasks?' + new URLSearchParams(p)),
  getTask:     (id) => req(`/tasks/${id}`),
  createTask:  (d) => req('/tasks', { method: 'POST', body: JSON.stringify(d) }),
  updateTask:  (id, d) => req(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteTask:  (id) => req(`/tasks/${id}`, { method: 'DELETE' }),
  toggleSubtask: (id, subId) => req(`/tasks/${id}/subtasks/${subId}`, { method: 'PATCH' }),

  // Habits
  getHabits:     () => req('/habits'),
  createHabit:   (d) => req('/habits', { method: 'POST', body: JSON.stringify(d) }),
  updateHabit:   (id, d) => req(`/habits/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteHabit:   (id) => req(`/habits/${id}`, { method: 'DELETE' }),
  completeHabit: (id) => req(`/habits/${id}/complete`, { method: 'POST' }),

  // Notes
  getNotes:    () => req('/notes'),
  createNote:  (d) => req('/notes', { method: 'POST', body: JSON.stringify(d) }),
  updateNote:  (id, d) => req(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteNote:  (id) => req(`/notes/${id}`, { method: 'DELETE' }),

  // Focus
  getFocus:    () => req('/focus'),
  createFocus: (d) => req('/focus', { method: 'POST', body: JSON.stringify(d) }),
  updateFocus: (id, d) => req(`/focus/${id}`, { method: 'PUT', body: JSON.stringify(d) }),

  // Stats
  getStats:    () => req('/stats'),
}
